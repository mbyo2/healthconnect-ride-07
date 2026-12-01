// Hospital bills on the Billing page (Wave 2 fix 2026-12-01, C-D1).
//
// create_hospital_bill writes ONLY hospital_billing; the Billing page
// reads billing_invoices, so a hospital bill was invisible there even
// though it exists and is readable. A database mirror into
// billing_invoices was rejected on evidence: trg_queue_zra_declaration
// fires on billing_invoices INSERT/UPDATE OF status, so a mirrored row
// flipped to 'paid' by a Billing-page payment would queue a ZRA sale
// declaration for a hospital bill (hospital_billing must NEVER declare
// — it is not the invoice of record); and Billing-page payments write
// billing_payments, which would update the mirror's paid/balance while
// hospital_billing stayed untouched — a second payable ledger.
// billing_invoices also has no patient_portion / insurer_portion
// columns, so a mirror would drop the insurance split.
//
// So the Billing page reads BOTH tables and renders hospital bills as
// read-only rows: receipt + PDF work, but Pay Online / Mark Paid /
// Refund are never offered for them — hospital bills are paid and
// managed in the Hospital Billing module, the surface that owns that
// ledger. Hospital bills carry no zra_* fields, so the ZRA Smart
// Invoice block (which renders only when zra_declaration_status is
// 'declared') can never appear for them.

export interface HospitalBillRow {
  id: string;
  hospital_id?: string | null;
  institution_id?: string | null;
  patient_id: string;
  invoice_number: string;
  items: Array<{
    description?: string;
    quantity?: number;
    unit_price?: number;
    total?: number;
    [key: string]: unknown;
  }>;
  subtotal: number;
  tax?: number | null;
  discount?: number | null;
  total_amount: number;
  paid_amount?: number | null;
  balance?: number | null;
  payment_status?: string | null;
  due_date?: string | null;
  notes?: string | null;
  insurance_provider?: string | null;
  patient_portion?: number | null;
  insurer_portion?: number | null;
  created_at: string;
}

export interface HospitalBillInvoice {
  id: string;
  institution_id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  items: HospitalBillRow["items"];
  subtotal: number;
  tax: number;
  discount: number;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: string;
  due_date: string | null;
  notes: string | null;
  created_at: string;
  source: "hospital";
  insurance_provider: string | null;
  patient_portion: number | null;
  insurer_portion: number | null;
}

/** hospital_billing.payment_status lives in a smaller vocabulary than
 *  billing_invoices.status; map it onto the Billing page's badges. */
export function mapHospitalBillStatus(paymentStatus: string | null | undefined): string {
  switch ((paymentStatus || "").toLowerCase()) {
    case "paid":
      return "paid";
    case "partial":
      return "partial";
    case "cancelled":
      return "cancelled";
    case "refunded":
      return "refunded";
    case "overdue":
      return "overdue";
    default:
      return "pending";
  }
}

/** Shape a hospital_billing row as a Billing-page invoice. The row is
 *  read-only by construction: no zra_* fields exist on it, so no ZRA
 *  block can ever render, and callers must not offer the
 *  billing_payments / Lenco / refund actions for source 'hospital'. */
export function mapHospitalBillToInvoice(
  bill: HospitalBillRow,
  patientName: string,
): HospitalBillInvoice {
  const paid = bill.paid_amount ?? 0;
  return {
    id: bill.id,
    institution_id: bill.hospital_id ?? bill.institution_id ?? "",
    invoice_number: bill.invoice_number,
    patient_id: bill.patient_id,
    patient_name: patientName,
    items: bill.items ?? [],
    subtotal: bill.subtotal ?? 0,
    tax: bill.tax ?? 0,
    discount: bill.discount ?? 0,
    total_amount: bill.total_amount ?? 0,
    paid_amount: paid,
    balance: bill.balance ?? (bill.total_amount ?? 0) - paid,
    status: mapHospitalBillStatus(bill.payment_status),
    due_date: bill.due_date ?? null,
    notes: bill.notes ?? null,
    created_at: bill.created_at,
    source: "hospital",
    insurance_provider: bill.insurance_provider ?? null,
    patient_portion: bill.patient_portion ?? null,
    insurer_portion: bill.insurer_portion ?? null,
  };
}
