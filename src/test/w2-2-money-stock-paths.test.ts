import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  mapHospitalBillToInvoice,
  mapHospitalBillStatus,
  type HospitalBillRow,
} from "@/lib/hospitalBillingDisplay";

// Wave 2 fix 2026-12-01 (agent W2-2) — money/stock paths.
// Pins the live-proven Wave-1 defects so a later edit cannot quietly
// reopen them:
//   C-D2 — fill + till-sale double-deducts stock for one prescription.
//   C-D5 — a prescription can be flagged "filled" by direct REST PATCH
//          with zero stock movement.
//   C-D1 — a hospital bill is invisible on the Billing page.
//   A-D2 — manual invoices record the insurer name but no monetary
//          split: NO-CHANGE by design (see w2-2-fixes.md); this file
//          pins that create_manual_invoice is NOT in the fix migration.

const root = path.resolve(__dirname, "../..");
const MIGRATION = "supabase/migrations/20261201_w2b_money_stock_paths.sql";
const migration = fs.readFileSync(path.join(root, MIGRATION), "utf8");
const billingPage = fs.readFileSync(path.join(root, "src/pages/Billing.tsx"), "utf8");

const bill = (over: Partial<HospitalBillRow> = {}): HospitalBillRow => ({
  id: "bill-1",
  hospital_id: "clinic-1",
  patient_id: "patient-1",
  invoice_number: "INV-TEST",
  items: [{ description: "General Consultation", quantity: 1, unit_price: 150, total: 150 }],
  subtotal: 150,
  tax: 0,
  discount: 0,
  total_amount: 150,
  paid_amount: 0,
  balance: 150,
  payment_status: "pending",
  due_date: null,
  notes: null,
  insurance_provider: null,
  patient_portion: 150,
  insurer_portion: 0,
  created_at: "2026-12-01T10:00:00.000Z",
  ...over,
});

describe("W2-2 C-D2 — already-dispensed guard (migration)", () => {
  it("defines the dispensed-quantity helper, definer-secured", () => {
    expect(migration.match(/CREATE OR REPLACE FUNCTION public\.prescription_dispensed_quantity/g)).toHaveLength(1);
    const body = migration.slice(migration.indexOf("prescription_dispensed_quantity"));
    expect(body).toContain("SECURITY DEFINER");
    expect(body).toContain("SET search_path TO 'public'");
  });

  it("helper counts rx_fill + rx_dispense movements filed against the prescription", () => {
    expect(migration).toContain("reference_type IN ('rx_fill', 'rx_dispense')");
    expect(migration).toContain("reference_id = p_prescription_id");
  });

  it("helper counts till-sale movements via the sale link, matched by medicine name", () => {
    expect(migration).toContain("m.reference_type = 'pos_sale'");
    expect(migration).toContain("s.prescription_id = p_prescription_id");
    expect(migration).toContain("lower(btrim(mi.medication_name)) = lower(btrim(v_med_name))");
  });

  it("create_pos_sale refuses a fully dispensed prescription and caps the remainder", () => {
    expect(migration).toContain("v_dispensed := public.prescription_dispensed_quantity(p_prescription_id);");
    expect(migration).toContain("v_remaining := COALESCE(v_rx.quantity, 1) - v_dispensed;");
    expect(migration).toContain("This prescription was already dispensed (% of % units)");
    expect(migration).toContain("IF p_prescription_id IS NOT NULL AND v_rx_qty > v_remaining THEN");
    expect(migration).toContain("Only % of % units of this prescription remain undispensed");
  });

  it("dispense_medicine_batches refuses a fill past the undispensed remainder", () => {
    expect(migration).toContain("IF p_reference_type IN ('rx_fill', 'rx_dispense') AND p_reference_id IS NOT NULL THEN");
    expect(migration).toContain("Only % of % units of this prescription remain to dispense (% already dispensed).");
  });

  it("adds no explicit stock UPDATE — the movement trigger still owns deduction", () => {
    expect(migration).not.toMatch(/UPDATE public\.medicine_batches/);
    expect(migration).not.toMatch(/quantity_remaining\s*=\s*quantity_remaining\s*-/);
    expect(migration).not.toMatch(/quantity_available\s*=\s*quantity_available\s*-/);
  });

  it("keeps the server-side tax lines (20261123 fix) in create_pos_sale", () => {
    expect(migration).toContain("resolve_item_tax_rate(p_pharmacy_id, v_inv.tax_template_id, 0)");
    expect(migration).toContain("v_total := v_subtotal - v_discount_amount + v_tax;");
  });

  it("keeps the already-billed / already-paid till guards intact", () => {
    // SQL-escaped apostrophes (patient''s) in the migration file.
    expect(migration).toContain("This prescription is already on the patient''s hospital bill");
    expect(migration).toContain("This prescription was already paid for at the till");
  });

  it("grants the helper per the scoped-GRANT rule", () => {
    expect(migration).toContain(
      "REVOKE EXECUTE ON FUNCTION public.prescription_dispensed_quantity(uuid) FROM PUBLIC, anon;",
    );
    expect(migration).toContain(
      "GRANT EXECUTE ON FUNCTION public.prescription_dispensed_quantity(uuid) TO authenticated, service_role;",
    );
  });
});

describe("W2-2 C-D5 — filled only via the dispense path (migration)", () => {
  it("defines the gate trigger function, definer-secured, with the sibling ACL", () => {
    expect(migration.match(/CREATE OR REPLACE FUNCTION public\.gate_rx_filled_on_dispense/g)).toHaveLength(1);
    const body = migration.slice(migration.indexOf("gate_rx_filled_on_dispense"));
    expect(body).toContain("SECURITY DEFINER");
    expect(body).toContain("SET search_path TO 'public'");
    expect(migration).toContain(
      "REVOKE EXECUTE ON FUNCTION public.gate_rx_filled_on_dispense() FROM PUBLIC, anon, authenticated;",
    );
    expect(migration).toContain(
      "GRANT EXECUTE ON FUNCTION public.gate_rx_filled_on_dispense() TO service_role;",
    );
  });

  it("creates a BEFORE UPDATE trigger on comprehensive_prescriptions", () => {
    expect(migration).toContain("CREATE TRIGGER trg_gate_rx_filled_on_dispense");
    expect(migration).toContain("BEFORE UPDATE ON public.comprehensive_prescriptions");
    expect(migration).toContain("EXECUTE FUNCTION public.gate_rx_filled_on_dispense()");
  });

  it("gates filled on dispensed >= quantity and partially_filled on dispensed > 0", () => {
    expect(migration).toContain("IF v_dispensed < v_qty THEN");
    expect(migration).toContain("This prescription cannot be marked filled");
    expect(migration).toContain("ELSIF v_dispensed <= 0 THEN");
    expect(migration).toContain("This prescription cannot be marked partially filled");
  });

  it("only gates transitions into filled / partially_filled", () => {
    expect(migration).toContain("NEW.status IS DISTINCT FROM OLD.status");
    expect(migration).toContain("NEW.fulfillment_status IS DISTINCT FROM OLD.fulfillment_status");
    expect(migration).toContain("NEW.status IN ('filled', 'partially_filled')");
  });
});

describe("W2-2 C-D1 — hospital bills on the Billing page (mapper)", () => {
  it("maps payment_status onto the page status vocabulary", () => {
    expect(mapHospitalBillStatus("pending")).toBe("pending");
    expect(mapHospitalBillStatus("paid")).toBe("paid");
    expect(mapHospitalBillStatus("partial")).toBe("partial");
    expect(mapHospitalBillStatus("cancelled")).toBe("cancelled");
    expect(mapHospitalBillStatus("refunded")).toBe("refunded");
    expect(mapHospitalBillStatus(null)).toBe("pending");
    expect(mapHospitalBillStatus("weird")).toBe("pending");
  });

  it("maps a hospital bill to a read-only invoice row", () => {
    const inv = mapHospitalBillToInvoice(bill(), "John Patient");
    expect(inv.source).toBe("hospital");
    expect(inv.invoice_number).toBe("INV-TEST");
    expect(inv.patient_name).toBe("John Patient");
    expect(inv.total_amount).toBe(150);
    expect(inv.balance).toBe(150);
    expect(inv.status).toBe("pending");
    expect(inv.items).toHaveLength(1);
    expect(inv.items[0].description).toBe("General Consultation");
  });

  it("computes the balance when the stored balance is null", () => {
    const inv = mapHospitalBillToInvoice(bill({ balance: null, paid_amount: 60 }), "John Patient");
    expect(inv.balance).toBe(90);
  });

  it("keeps the insurance split on the row (never dropped by the mapping)", () => {
    const inv = mapHospitalBillToInvoice(
      bill({ total_amount: 500, patient_portion: 100, insurer_portion: 400, insurance_provider: "ZSIC" }),
      "John Patient",
    );
    expect(inv.patient_portion).toBe(100);
    expect(inv.insurer_portion).toBe(400);
    expect(inv.insurance_provider).toBe("ZSIC");
  });

  it("carries no ZRA fiscal fields, so no Smart Invoice block can render", () => {
    const inv = mapHospitalBillToInvoice(bill(), "John Patient");
    expect(inv).not.toHaveProperty("zra_declaration_status");
    expect(inv).not.toHaveProperty("zra_rcpt_no");
    expect(inv).not.toHaveProperty("zra_sdc_id");
    expect(inv).not.toHaveProperty("zra_qr_code_url");
  });

  it("Billing page reads hospital_billing and gates payment actions off hospital rows", () => {
    expect(billingPage).toContain('supabase.from("hospital_billing")');
    expect(billingPage).toContain("mapHospitalBillToInvoice");
    expect(billingPage).toContain('invoice.source !== "hospital"');
    expect(billingPage).toContain('invoice.source === "hospital"');
    expect(billingPage).toContain("Hospital bill — pay or manage it in Hospital Billing.");
  });
});

describe("W2-2 A-D2 — manual invoices stay split-free by design", () => {
  it("the fix migration does not touch create_manual_invoice or create_hospital_bill", () => {
    expect(migration).not.toContain("CREATE OR REPLACE FUNCTION public.create_manual_invoice");
    expect(migration).not.toContain("CREATE OR REPLACE FUNCTION public.create_hospital_bill");
    // The header documents WHY no split is added (billing_invoices has
    // no split columns); the migration itself adds no split arithmetic.
    expect(migration).not.toMatch(/insurer_portion\s*=/);
    expect(migration).not.toMatch(/patient_portion\s*=/);
  });
});
