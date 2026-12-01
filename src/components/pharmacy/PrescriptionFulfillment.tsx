// @ts-nocheck -- pre-existing loose Supabase typings; tracked for cleanup
import { safeDocumentWrite } from "@/utils/safePrint";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useOfflineMode } from "@/hooks/use-offline-mode";
import { safeCryptoUUID } from "@/utils/storage";
import { providerDisplayName } from "@/utils/providerDisplay";
import {
  Pill, AlertTriangle, CheckCircle, Package, Plus, Trash2,
  Printer, Search, User, FileText, CheckCircle2, Receipt
} from "lucide-react";
import { downloadReceiptPdf } from "@/utils/receiptPdf";
import { useInstitutionContext } from "@/hooks/useInstitutionContext";
import { useAuth } from "@/context/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { resolveInventoryItem, precheckDispenseLines, dispenseFEFO } from "./pharmacyStockService";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import { PatientQuickCreateDialog } from "@/components/hospital/PatientQuickCreateDialog";
import { UserPlus } from "lucide-react";

interface Prescription {
  id: string;
  prescription_number?: string;
  patient_id: string;
  medication_name: string;
  dosage: string;
  quantity?: number;
  duration_days?: number;
  frequency?: string;
  prescribed_by: string;
  prescribed_date: string;
  notes?: string;
  fulfillment_status?: "pending" | "filled" | "partially_filled" | "cancelled";
  patient_name?: string;
}

interface MedicationItem {
  id: string;
  medication_name: string;
  dosage: string;
  instructions: string;
  quantity: number;
  duration_days: number;
}

export function PrescriptionFulfillment() {
  const { user } = useAuth();
  const { institution, institutionId, loading: institutionLoading } = useInstitutionContext();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isOnline, queueOfflineAction, cacheForOffline, getOfflineCache } = useOfflineMode();

  // Multi-medication prescribing state
  const [showNewRxDialog, setShowNewRxDialog] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [showCreatePatient, setShowCreatePatient] = useState(false);
  const [patientList, setPatientList] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [rxNotes, setRxNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [medicationItems, setMedicationItems] = useState<MedicationItem[]>([
    {
      id: "med-1",
      medication_name: "",
      dosage: "1 tab twice daily",
      instructions: "Take with meals",
      quantity: 10,
      duration_days: 5,
    },
  ]);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);

      if (!isOnline) {
        const cachedData = await getOfflineCache("pharmacy_prescriptions");
        if (cachedData) {
          setPrescriptions(cachedData);
          setLoading(false);
          return;
        }
      }

      let query = (supabase as any).from("comprehensive_prescriptions").select("*");

      // Scope to this pharmacy's queue plus unassigned network prescriptions.
      // Without a linked institution we show unassigned (pharmacy_id IS NULL)
      // prescriptions — never the whole network queue.
      if (institutionId) {
        query = query.or(`pharmacy_id.eq.${institutionId},pharmacy_id.is.null`);
      } else {
        query = query.is("pharmacy_id", null);
      }

      const { data: prescriptionsData, error } = await query
        .order("prescribed_date", { ascending: false })
        .limit(100);
      if (error) throw error;

      // Batch fetch profile names
      const patientIds = Array.from(new Set((prescriptionsData || []).map((p: any) => p.patient_id).filter(Boolean)));
      const providerIds = Array.from(new Set((prescriptionsData || []).map((p: any) => p.provider_id).filter(Boolean)));
      const allProfileIds = Array.from(new Set([...patientIds, ...providerIds]));

      let profileMap: Record<string, any> = {};
      if (allProfileIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, email, role")
          .in("id", allProfileIds as string[]);
        (profiles || []).forEach((prof) => {
          profileMap[prof.id] = prof;
        });
      }

      const prescriptionsWithStatus = (prescriptionsData || []).map((prescription: any) => {
        const patientProf = profileMap[prescription.patient_id];
        const providerProf = profileMap[prescription.provider_id];
        return {
          id: prescription.id,
          prescription_number: prescription.prescription_number,
          patient_id: prescription.patient_id,
          medication_name: prescription.medication_name,
          dosage: prescription.dosage,
          quantity: prescription.quantity,
          duration_days: prescription.duration_days,
          frequency: prescription.instructions,
          prescribed_by: providerProf
            ? providerDisplayName({ first_name: providerProf.first_name, last_name: providerProf.last_name, role: (providerProf as any)?.role })
            : "Pharmacy / Attending Provider",
          prescribed_date: prescription.prescribed_date,
          notes: prescription.notes,
          fulfillment_status: prescription.status as "pending" | "filled" | "partially_filled" | "cancelled",
          patient_name: patientProf
            ? `${patientProf.first_name || ""} ${patientProf.last_name || ""}`.trim() || patientProf.email
            : "Walk-in Patient",
        };
      });

      setPrescriptions(prescriptionsWithStatus);
      await cacheForOffline("pharmacy_prescriptions", prescriptionsWithStatus);
    } catch (error) {
      console.error("Error loading prescriptions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, [institutionId, institutionLoading, isOnline, cacheForOffline, getOfflineCache]);

  const searchPatients = async (query: string) => {
    setPatientSearch(query);
    if (!query || query.length < 2) {
      setPatientList([]);
      return;
    }
    const { data } = await supabase
      .rpc("search_patients_for_provider", { p_search: query });
    setPatientList(data || []);
  };

  const handleAddMedication = () => {
    setMedicationItems((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        medication_name: "",
        dosage: "1 tab daily",
        instructions: "Take as directed",
        quantity: 10,
        duration_days: 7,
      },
    ]);
  };

  const handleRemoveMedication = (id: string) => {
    if (medicationItems.length <= 1) {
      toast({ title: "Must contain at least 1 medication" });
      return;
    }
    setMedicationItems((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateMed = (id: string, field: keyof MedicationItem, val: any) => {
    setMedicationItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: val } : m))
    );
  };

  const handleCreateMultiRx = async () => {
    // P0-7: never write a prescription without an authenticated prescriber.
    // provider_id must be the session user — never fall back to the patient.
    if (!user?.id) {
      toast({ title: "You must be signed in to create a prescription.", variant: "destructive" });
      return;
    }
    if (!selectedPatient?.id) {
      toast({ title: "Please select a patient", variant: "destructive" });
      return;
    }
    const invalid = medicationItems.some((m) => !m.medication_name.trim() || !m.dosage.trim());
    if (invalid) {
      toast({ title: "Fill in medication name and dosage for all items", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      if (!institutionId) {
        toast({ title: "No pharmacy branch linked to this account", variant: "destructive" });
        return;
      }

      // GAP-02/GAP-04: resolve every medication to an inventoried item and
      // pre-check dispensable stock BEFORE writing anything — a shortfall or
      // unresolvable item aborts the whole dispense (no partial fulfillment).
      const dispenseLines = [];
      for (const m of medicationItems) {
        const name = m.medication_name.trim();
        const resolved = await resolveInventoryItem(institutionId, "medication_inventory", name);
        if (!resolved) {
          throw new Error(`"${name}" is not in pharmacy inventory — add it to inventory before dispensing.`);
        }
        dispenseLines.push({
          inventoryTable: "medication_inventory" as const,
          inventoryItemId: resolved.id,
          quantity: Math.max(1, Math.round(m.quantity || 1)),
          productName: name,
        });
      }
      await precheckDispenseLines(institutionId, dispenseLines);

      const rxNo = `RX-PHARM-${Date.now().toString(36).toUpperCase()}`;
      const prescribedDate = new Date().toISOString();

      const inserts = medicationItems.map((m) => ({
        provider_id: user.id,
        patient_id: selectedPatient.id,
        pharmacy_id: institutionId || null,
        institution_id: institutionId || null,
        prescription_number: rxNo,
        medication_name: m.medication_name.trim(),
        dosage: m.dosage.trim(),
        instructions: m.instructions.trim(),
        quantity: m.quantity || 1,
        duration_days: m.duration_days || 7,
        status: "filled", // Pharmacy dispenses directly
        prescribed_date: prescribedDate,
        notes: rxNotes || "Direct Pharmacy Dispensing",
      }));

      const { data: createdRows, error } = await (supabase as any)
        .from("comprehensive_prescriptions")
        .insert(inserts)
        .select("id");

      // P0-7: the server-side safety gate refuses allergy/interaction
      // conflicts with HTTP 400 + a plain-language message — show that
      // message verbatim so the pharmacist sees WHY, not a generic failure.
      // friendlyErrorMessage passes short plain-language messages (like the
      // gate's) through unchanged and only collapses technical system text.
      if (error) {
        toast({ title: friendlyErrorMessage(error, "Failed to dispense prescription"), variant: "destructive" });
        return;
      }

      // FEFO-dispense the batch ledger, one atomic call per line, linked to
      // the prescription row it fulfills.
      const createdIds: string[] = ((createdRows as any[]) || []).map((r: any) => r.id);
      try {
        for (let i = 0; i < dispenseLines.length; i++) {
          const line = dispenseLines[i];
          await dispenseFEFO(institutionId, line.inventoryTable, line.inventoryItemId, line.quantity, {
            referenceType: "rx_dispense",
            referenceId: createdIds[i],
            notes: `Rx ${rxNo} — ${line.productName}`,
          });
        }
      } catch (fefoError: any) {
        // Prescription rows are already recorded; the ledger is untouched for
        // failed lines. Surface loudly so the dispense can be retried.
        throw new Error(
          `Prescriptions recorded but stock dispense failed: ${fefoError?.message || "FEFO dispense failed"}. Retry from the queue.`
        );
      }

      // Wave 3: the server-side INSERT trigger forces new rows to 'pending'
      // (a prescription cannot be born filled — no stock has moved yet), so
      // flip the just-dispensed rows to 'filled' now that FEFO has moved
      // the stock. The UPDATE gate permits this only when dispensed >=
      // quantity; a failure here leaves the rows 'pending' (safe — they can
      // be flipped from the queue once the stock is confirmed), never
      // falsely filled.
      for (const id of createdIds) {
        const { error: fillError } = await (supabase as any)
          .from("comprehensive_prescriptions")
          .update({ status: "filled", fulfillment_status: "filled" })
          .eq("id", id);
        if (fillError) {
          throw new Error(
            `Stock dispensed but the prescription could not be marked filled: ${friendlyErrorMessage(fillError)}. Retry from the queue.`
          );
        }
      }

      toast({
        title: "Prescription Dispensed",
        description: `Successfully dispensed ${medicationItems.length} medication(s) under Rx #${rxNo}`,
      });

      setShowNewRxDialog(false);
      setSelectedPatient(null);
      setPatientSearch("");
      setRxNotes("");
      setMedicationItems([
        {
          id: "med-1",
          medication_name: "",
          dosage: "1 tab twice daily",
          instructions: "Take with meals",
          quantity: 10,
          duration_days: 5,
        },
      ]);
      loadPrescriptions();
    } catch (e: any) {
      console.error("Error creating pharmacy prescription:", e);
      toast({ title: "Failed to dispense prescription", description: friendlyErrorMessage(e), variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFulfillmentStatus = async (prescriptionId: string, newStatus: string) => {
    try {
      // P1-27: never dispense from stale dropdown state. Re-fetch the
      // prescription's current status from the server first; only the valid
      // pre-dispense state ('pending' in this component's status vocabulary)
      // may proceed. Anything else aborts with NOTHING changed — no stock
      // movement, no local or server status write.
      if (newStatus === "filled" && isOnline) {
        const { data: fresh, error: freshError } = await (supabase as any)
          .from("comprehensive_prescriptions")
          .select("status, fulfillment_status")
          .eq("id", prescriptionId)
          .single();
        const currentStatus = (fresh as any)?.status ?? (fresh as any)?.fulfillment_status;
        if (freshError || currentStatus !== "pending") {
          toast({
            title: "This prescription is no longer awaiting dispensing — it may already have been filled or cancelled.",
            variant: "destructive",
          });
          return;
        }
      }

      // GAP-02/GAP-04: filling an Rx decrements the batch ledger via FEFO.
      // Dispense first; on any failure the status update is skipped so the
      // queue still shows the prescription as pending.
      if (newStatus === "filled" && isOnline && institutionId) {
        const rx = prescriptions.find((p) => p.id === prescriptionId);
        if (rx) {
          const name = (rx.medication_name || "").trim();
          const resolved = await resolveInventoryItem(institutionId, "medication_inventory", name);
          if (!resolved) {
            throw new Error(`"${name}" is not in pharmacy inventory — add it to inventory before filling.`);
          }
          const qty = Math.max(1, Math.round(rx.quantity || 1));
          await precheckDispenseLines(institutionId, [
            { inventoryTable: "medication_inventory", inventoryItemId: resolved.id, quantity: qty, productName: name },
          ]);
          await dispenseFEFO(institutionId, "medication_inventory", resolved.id, qty, {
            referenceType: "rx_fill",
            referenceId: prescriptionId,
            notes: `Rx fill — ${name}`,
          });
        }
      }

      setPrescriptions((prev) =>
        prev.map((p) => {
          if (p.id === prescriptionId) {
            return {
              ...p,
              fulfillment_status: newStatus as any,
            };
          }
          return p;
        })
      );

      if (!isOnline) {
        await queueOfflineAction({
          id: safeCryptoUUID(),
          type: "UPDATE_PRESCRIPTION_STATUS",
          table: "comprehensive_prescriptions",
          data: { id: prescriptionId, status: newStatus },
        });
        toast({ title: "Status saved offline" });
        return;
      }

      const { error } = await (supabase as any)
        .from("comprehensive_prescriptions")
        .update({ fulfillment_status: newStatus, status: newStatus })
        .eq("id", prescriptionId);
      if (error) throw error;

      toast({ title: "Prescription Status Updated" });
    } catch (error: any) {
      console.error("Error updating fulfillment status:", error);
      toast({ title: "Could not fill prescription", description: friendlyErrorMessage(error), variant: "destructive" });
    }
  };

  const handlePrintSlip = (item: Prescription) => {
    // Find all items sharing the same prescription number
    const batch = item.prescription_number
      ? prescriptions.filter((p) => p.prescription_number === item.prescription_number)
      : [item];

    // Scan-to-verify loop (FEATURE 2): every label carries a barcode value —
    // the prescription's own barcode if set, else its RX number. The pharmacy
    // scanner reads this value and matches it against the prescription at
    // dispensing/administration time.
    const barcodeValue = (b: Prescription) =>
      (b as any).barcode || b.prescription_number || b.id;

    const printWin = window.open("", "_blank");
    if (!printWin) return;

    const itemsHtml = batch.map((b, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px; font-weight: bold;">${idx + 1}. ${b.medication_name}</td>
        <td style="padding: 8px;">${b.dosage}</td>
        <td style="padding: 8px;">${b.quantity || 1} units</td>
        <td style="padding: 8px; color: #475569;">${b.frequency || 'Take as directed'}</td>
        <td style="padding: 8px;">
          <div class="barcode-box">
            <div class="barcode-caption">SCAN TO VERIFY</div>
            <div class="barcode-value">${barcodeValue(b)}</div>
          </div>
        </td>
      </tr>
    `).join("");

    safeDocumentWrite(printWin, `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Dispensing Slip - ${item.prescription_number || item.id}</title>
          <style>
            body { font-family: sans-serif; padding: 25px; max-width: 750px; margin: auto; }
            .header { border-bottom: 2px solid #0073ea; padding-bottom: 10px; margin-bottom: 15px; }
            .title { font-size: 20px; font-weight: bold; color: #0073ea; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
            th { background: #0f172a; color: white; padding: 8px; text-align: left; }
            /* Scan-to-verify barcode value label (clean fallback; swap for a
               real Code128 render, e.g. jsbarcode, when the dependency lands) */
            .barcode-box { border: 2px solid #0f172a; border-radius: 6px; padding: 4px 8px; display: inline-block; text-align: center; background: #fff; }
            .barcode-caption { font-size: 9px; font-weight: bold; letter-spacing: 1px; color: #475569; }
            .barcode-value { font-family: monospace; font-size: 13px; font-weight: bold; letter-spacing: 1px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">DOC' O CLOCK PHARMACY NETWORK</div>
            <div>Official Prescription Dispensing Slip</div>
          </div>
          <p><strong>Patient:</strong> ${item.patient_name || "Patient"}</p>
          <p><strong>Prescription #:</strong> ${item.prescription_number || item.id}</p>
          <p><strong>Date:</strong> ${new Date(item.prescribed_date).toLocaleDateString()}</p>
          <table>
            <thead><tr><th>Medication</th><th>Dosage</th><th>Qty</th><th>Instructions</th><th>Verify Barcode</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <p style="font-size: 11px; color: #64748b; margin-top: 10px;">
            SAFETY: Scan the Verify Barcode against the prescription before dispensing or administering.
            Mismatches must not be dispensed without a documented pharmacist override.
          </p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const getStatusPill = (st: string) => {
    switch (st) {
      case "filled":
        return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-success-700">Filled</span>;
      case "cancelled":
        return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-error-700">Cancelled</span>;
      case "partially_filled":
        return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-purple-700">Partially Filled</span>;
      default:
        return <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-warning-700">Pending Rx</span>;
    }
  };

  if (loading || institutionLoading) {
    return <div className="p-8 text-center text-xs font-bold text-slate-400">Loading prescription queue...</div>;
  }

  return (
    <div className="space-y-4 font-sans text-foreground">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Pill className="h-5 w-5 text-primary-500" />
          <h2 className="text-base font-semibold">Pharmacy Prescription &amp; Dispensing Queue</h2>
          {!isOnline && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" /> Offline
            </span>
          )}
        </div>

        <Dialog open={showNewRxDialog} onOpenChange={setShowNewRxDialog}>
          <DialogTrigger asChild>
            <button className="px-4 py-2 rounded-full bg-gold hover:bg-gold-deep text-gold-ink font-semibold text-xs flex items-center gap-1.5 self-start">
              <Plus className="h-4 w-4" />
              <span>Prescribe &amp; Dispense (Multi-Drug)</span>
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="font-bold text-xl flex items-center gap-2">
                <Pill className="h-6 w-6 text-primary-500" />
                Pharmacy Direct Dispensing (Multi-Medication)
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              {/* Patient Selection */}
              <div>
                <label className="font-bold text-muted-foreground uppercase">Patient / Customer *</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                  placeholder="Search customer by name or email..."
                  value={patientSearch}
                  onChange={(e) => searchPatients(e.target.value)}
                />
                {patientList.length > 0 && !selectedPatient && (
                  <div className="mt-1 border rounded-xl max-h-36 overflow-y-auto bg-card shadow-sm">
                    {patientList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="w-full text-left px-3 py-2 text-xs hover:bg-muted flex items-center justify-between border-b last:border-b-0"
                        onClick={() => {
                          setSelectedPatient(p);
                          setPatientSearch(`${p.first_name || ""} ${p.last_name || ""}`.trim() || p.email);
                        }}
                      >
                        <span className="font-bold">{p.first_name} {p.last_name} ({p.email})</span>
                        <span className="text-primary-500 font-bold">Select</span>
                      </button>
                    ))}
                  </div>
                )}
                {/* Create-on-missing: the provider search only finds
                    existing relationships — create a walk-in patient
                    inline and auto-select them. */}
                {institutionId && !selectedPatient && (
                  <button
                    type="button"
                    onClick={() => setShowCreatePatient(true)}
                    className="mt-2 inline-flex items-center gap-1.5 font-semibold text-primary-500 hover:underline"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> New patient? Create them without leaving this page
                  </button>
                )}
                {institutionId && (
                  <PatientQuickCreateDialog
                    institutionId={institutionId}
                    open={showCreatePatient}
                    onOpenChange={setShowCreatePatient}
                    initialName={patientSearch}
                    onCreated={(p) => {
                      setSelectedPatient({ id: p.id, first_name: p.firstName, last_name: p.lastName, email: p.email });
                      setPatientSearch(p.name);
                      setPatientList([]);
                    }}
                  />
                )}
                {selectedPatient && (
                  <div className="mt-2 p-2.5 rounded-xl bg-primary-500/10 border border-primary-500/30 flex items-center justify-between">
                    <span className="font-bold text-primary-500">Customer: {selectedPatient.first_name} {selectedPatient.last_name}</span>
                    <button
                      type="button"
                      onClick={() => { setSelectedPatient(null); setPatientSearch(""); }}
                      className="text-rose-500 font-bold hover:underline"
                    >
                      Change
                    </button>
                  </div>
                )}
              </div>

              {/* Medication Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-muted-foreground uppercase">
                    Medications ({medicationItems.length} item{medicationItems.length > 1 ? 's' : ''})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMedication}
                    className="px-3 py-1 rounded-full bg-primary-500/10 hover:bg-primary-500 hover:text-white text-primary-500 font-semibold text-xs flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" /> Add Another Medication
                  </button>
                </div>

                {medicationItems.map((item, idx) => (
                  <div key={item.id} className="p-3.5 rounded-2xl border border-border bg-background space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-primary-500 text-white font-bold text-xs">
                        Item #{idx + 1}
                      </span>
                      {medicationItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(item.id)}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="font-bold text-foreground">Medication Name *</label>
                      <input
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                        placeholder="e.g. Amoxicillin 500mg"
                        value={item.medication_name}
                        onChange={(e) => handleUpdateMed(item.id, "medication_name", e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-foreground">Dosage *</label>
                        <input
                          className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                          placeholder="e.g. 1 tab 3x daily"
                          value={item.dosage}
                          onChange={(e) => handleUpdateMed(item.id, "dosage", e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="font-bold text-foreground">Quantity</label>
                          <input
                            type="number"
                            min={1}
                            className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                            value={item.quantity}
                            onChange={(e) => handleUpdateMed(item.id, "quantity", parseInt(e.target.value) || 1)}
                          />
                        </div>
                        <div>
                          <label className="font-bold text-foreground">Days</label>
                          <input
                            type="number"
                            min={1}
                            className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                            value={item.duration_days}
                            onChange={(e) => handleUpdateMed(item.id, "duration_days", parseInt(e.target.value) || 1)}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-foreground">Instructions</label>
                      <input
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                        placeholder="Take after meals"
                        value={item.instructions}
                        onChange={(e) => handleUpdateMed(item.id, "instructions", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="font-bold text-muted-foreground uppercase">Dispensing Notes</label>
                <textarea
                  rows={2}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-border font-medium"
                  placeholder="Notes, pharmacist remarks, batch IDs..."
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="mt-3">
              <button
                type="button"
                onClick={() => setShowNewRxDialog(false)}
                className="px-4 py-2 rounded-xl font-bold text-slate-500 hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCreateMultiRx}
                className="px-5 py-2.5 rounded-full bg-gold hover:bg-gold-deep text-gold-ink font-semibold flex items-center gap-1.5"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isSubmitting ? "Dispensing..." : `Dispense (${medicationItems.length} Meds)`}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="w-full overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-xs font-semibold uppercase text-muted-foreground">
              <th className="py-2.5 px-4">Medication Name</th>
              <th className="py-2.5 px-3">Patient</th>
              <th className="py-2.5 px-3 text-center">Fulfillment Status</th>
              <th className="py-2.5 px-3">Dosage &amp; Instructions</th>
              <th className="py-2.5 px-3">Prescriber / Rx #</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {prescriptions.map((p) => (
              <tr key={p.id} className="hover:bg-muted transition-colors">
                <td className="py-3 px-4 font-semibold text-foreground">
                  <div className="flex items-center gap-1.5">
                    <Pill className="h-3.5 w-3.5 text-primary-500" />
                    <span>{p.medication_name}</span>
                  </div>
                  {p.quantity && (
                    <span className="text-xs text-slate-400 font-normal">Qty: {p.quantity} units</span>
                  )}
                </td>
                <td className="py-3 px-3 font-bold text-primary-500">{p.patient_name}</td>
                <td className="py-3 px-3 text-center">{getStatusPill(p.fulfillment_status || "pending")}</td>
                <td className="py-3 px-3">
                  <div className="font-semibold">{p.dosage}</div>
                  <div className="text-xs text-slate-400">{p.frequency}</div>
                </td>
                <td className="py-3 px-3 text-slate-600">
                  <div>{p.prescribed_by}</div>
                  {p.prescription_number && (
                    <span className="text-xs text-slate-400 tabular-nums">{p.prescription_number}</span>
                  )}
                </td>
                <td className="py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <select
                      value={p.fulfillment_status || "pending"}
                      onChange={(e) => updateFulfillmentStatus(p.id, e.target.value)}
                      className="p-1 rounded-lg border border-border text-xs font-bold bg-card"
                    >
                      <option value="pending">Pending</option>
                      <option value="partially_filled">Partially Filled</option>
                      <option value="filled">Filled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => handlePrintSlip(p)}
                      className="p-1.5 rounded-lg border border-border hover:bg-primary-500 hover:text-white transition-colors"
                      title="Print Dispensing Slip"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        downloadReceiptPdf({
                          title: "Prescription Dispensing",
                          receiptNumber: p.prescription_number || p.id.slice(0, 8).toUpperCase(),
                          date: p.dispensed_date || p.prescribed_date || new Date().toISOString(),
                          issuerName: institution?.name || "Doc'O Clock Pharmacy",
                          customerName: p.patient_name || "Patient",
                          items: [
                            {
                              description: p.medication_name || "Medication",
                              quantity: p.quantity || 1,
                              unitPrice: p.unit_price || 0,
                              note: p.dosage ? `Dosage: ${p.dosage}` : undefined,
                            },
                          ],
                          paymentMethod: p.payment_method || undefined,
                          notes: p.prescription_number ? `Rx: ${p.prescription_number}` : undefined,
                          servedBy: p.dispensed_by || undefined,
                        })
                      }
                      className="p-1.5 rounded-lg border border-border hover:bg-primary-500 hover:text-white transition-colors"
                      title="Download PDF Receipt"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PrescriptionFulfillment;

