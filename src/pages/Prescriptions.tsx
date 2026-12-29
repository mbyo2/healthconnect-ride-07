// @ts-nocheck -- pre-existing loose Supabase typings; tracked for cleanup
import { safeDocumentWrite } from "@/utils/safePrint";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import React, { useState, useMemo } from "react";
import {
  Pill, Calendar, User, Clock, Download, Plus, FileText, Search,
  ExternalLink, Filter, CheckCircle2, AlertTriangle, Trash2, ShieldAlert,
  Printer, ArrowRight, Sparkles, Info, CheckCircle
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useUserRoles } from "@/context/UserRolesContext";
import { PHARMACY_SIDE_ROLES, PRESCRIBING_ROLES } from "@/config/roleConfig";
import { useInstitutionContext } from "@/hooks/useInstitutionContext";
import { PatientQuickCreateDialog } from "@/components/hospital/PatientQuickCreateDialog";
import { UserPlus } from "lucide-react";
import { usePatientAccessLog } from "@/hooks/usePatientAccessLog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { checkInteractions, getPatientAllergies, checkAllergyMatches, getPatientActiveMedications, isBlocking, type DrugInteraction } from "@/utils/drug-interactions";
import { loadDoseRanges, checkDose, type DoseCheckResult, type DoseRange } from "@/utils/dose-check";
import { TemplatePicker } from "@/components/clinical/NoteTemplates";
import { RefillRequestsQueue } from "@/components/provider/RefillRequestsQueue";
import { DrugInteractionAlert } from "@/components/clinical/DrugInteractionAlert";
import { AllergyAlertSystem } from "@/components/clinical/AllergyAlertSystem";
import { EmptyState, LoadingSkeleton } from "@/components/shared";
import { SuggestionBanner, HealthTipCard, NextStepsCard } from "@/components/guidance";
import { useNavigate } from "react-router-dom";
import { providerDisplayName } from "@/utils/providerDisplay";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import { DoseTimingPicker } from "@/components/clinical/DoseTiming";
import { withDoseTiming, type DoseTime } from "@/utils/dose-timing";

interface MedicationItem {
  id: string;
  medication_name: string;
  dosage: string;
  instructions: string;
  quantity: number;
  duration_days: number;
  refills_remaining: number;
  times: DoseTime[];
}

const COMMON_DOSAGES = [
  "1 tablet once daily",
  "1 tablet twice daily (12hr)",
  "1 tablet 3x daily with meals",
  "2 tablets once daily",
  "5ml (1 tsp) 3x daily",
  "10ml 2x daily after food",
  "1 capsule at bedtime",
  "Apply thin layer 2x daily",
];

const COMMON_DRUGS = [
  "Amoxicillin 500mg",
  "Paracetamol 500mg",
  "Ibuprofen 400mg",
  "Azithromycin 250mg",
  "Metformin 500mg",
  "Amlodipine 5mg",
  "Omeprazole 20mg",
  "Ciprofloxacin 500mg",
  "Cetirizine 10mg",
  "Salbutamol Inhaler 100mcg",
  "Artemether/Lumefantrine (Coartem)",
  "Metronidazole 400mg",
  "Multivitamin Syrup",
];

export const Prescriptions = () => {
  const { user } = useAuth();
  const { availableRoles } = useUserRoles();
  const { institutionId, affiliations } = useInstitutionContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showNewPrescription, setShowNewPrescription] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchPatient, setSearchPatient] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const isPharmacistUser = availableRoles.some((r) =>
    (PHARMACY_SIDE_ROLES as readonly string[]).includes(r)
  );

  // The dispense queue spans ALL of the pharmacist's pharmacy affiliations
  // (owned + staff) — not just the active workspace. The institution hook
  // defaults the active workspace to the admin affiliation, so a pharmacist
  // who was auto-provisioned a personal pharmacy AND is employed at another
  // pharmacy would otherwise never see prescriptions assigned to the
  // employer's pharmacy.
  const pharmacyAffiliationIds = useMemo(() => {
    const ids = affiliations
      .filter((a) => (a.type || "").toLowerCase().includes("pharm"))
      .map((a) => a.id);
    if (ids.length === 0 && institutionId && !ids.includes(institutionId)) {
      return [institutionId]; // safe fallback while affiliations resolve
    }
    return ids;
  }, [affiliations, institutionId]);

  const [selectedPatient, setSelectedPatient] = useState<{ id: string; name: string; email: string } | null>(null);
  const [showCreatePatient, setShowCreatePatient] = useState(false);
  const [rxNotes, setRxNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [interactionAlerts, setInteractionAlerts] = useState<string[]>([]);
  const [allergyAlerts, setAllergyAlerts] = useState<{ medication: string; allergen: string }[]>([]);
  const [allergyOverride, setAllergyOverride] = useState(false);
  // Dose-range + blocking-interaction gating (submit-time safety, audit 2026-10-20)
  const [doseAlerts, setDoseAlerts] = useState<{ medication: string; result: DoseCheckResult }[]>([]);
  const [doseOverride, setDoseOverride] = useState(false);
  const [blockingInteractions, setBlockingInteractions] = useState<DrugInteraction[]>([]);
  const [interactionOverride, setInteractionOverride] = useState(false);

  // Dose-range reference data (medication_dose_ranges) — same source the
  // PrescriptionWriter component uses.
  const { data: doseRanges = [] } = useQuery<DoseRange[]>({
    queryKey: ["dose-ranges"],
    queryFn: loadDoseRanges,
    staleTime: 1000 * 60 * 30,
  });

  // Multi-medication item list
  const [medicationItems, setMedicationItems] = useState<MedicationItem[]>([
    {
      id: "med-1",
      medication_name: "",
      dosage: "1 tablet twice daily (12hr)",
      instructions: "Take after meals with water",
      quantity: 10,
      duration_days: 5,
      refills_remaining: 0,
      times: ["Morning", "Evening"],
    }
  ]);

  // Prescribers, dispensers and facility admins see the provider-side board.
  // Only the six legal prescribing professions may WRITE prescriptions —
  // nurses, allied health, lab and community cadres get the patient view.
  const isPrescriber = availableRoles.some((r) =>
    (PRESCRIBING_ROLES as readonly string[]).includes(r)
  );
  const isProvider = isPrescriber ||
    availableRoles.some((r) =>
      (PHARMACY_SIDE_ROLES as readonly string[]).includes(r) ||
      r === 'institution_admin'
    );

  // Audit trail (2026-11-11): the prescription list actually on screen
  // is a logged view — a patient selecting a patient in the composer
  // opens that patient's prescriptions ('view'); a non-provider user
  // sees exactly their own list ('self_view', derived server-side).
  // Mirrors the query branch below; fire-and-forget.
  usePatientAccessLog(
    selectedPatient?.id ?? (!isProvider ? user?.id : null),
    "prescriptions"
  );

  const { data: prescriptions = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["prescriptions", user?.id, isProvider, institutionId, pharmacyAffiliationIds.join(",")],
    queryFn: async () => {
      if (!user) return [];
      // NOTE: comprehensive_prescriptions.(patient_id|provider_id) FK at
      // auth.users, so `profiles!..._fkey` join hints are invalid
      // PostgREST. Participants are resolved in two steps: patient rows via
      // the "Appointment participants can view each other's profiles" RLS
      // policy, provider rows via the public provider_directory view.
      const query = (supabase as any)
        .from("comprehensive_prescriptions")
        .select(
          "id, medication_name, dosage, duration_days, prescribed_date, status, " +
          "refills_remaining, instructions, quantity, generic_name, strength, " +
          "prescription_number, notes, patient_id, provider_id, pharmacy_id"
        )
        .order("prescribed_date", { ascending: false });

      if (isProvider) {
        // Providers see their own written prescriptions.
        // Pharmacists ALSO see unassigned prescriptions (pharmacy_id IS NULL)
        // so they can claim them — RLS policy "Pharmacists can view unassigned
        // prescriptions" allows this.
        const isPharmacist = availableRoles.some((r) =>
          (PHARMACY_SIDE_ROLES as readonly string[]).includes(r)
        );
        if (isPharmacist) {
          const pharmacyFilter = pharmacyAffiliationIds.length > 0
            ? `,pharmacy_id.in.(${pharmacyAffiliationIds.join(",")})`
            : "";
          query.or(
            `provider_id.eq.${user.id}${pharmacyFilter}` +
            `,and(pharmacy_id.is.null,status.in.(pending,assigned))`
          );
        } else {
          query.or(`provider_id.eq.${user.id}${institutionId ? `,pharmacy_id.eq.${institutionId}` : ''}`);
        }
      } else {
        query.eq("patient_id", user.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      const rows = data || [];

      const patientIds = [...new Set(rows.map((r: any) => r.patient_id).filter(Boolean))];
      const providerIds = [...new Set(rows.map((r: any) => r.provider_id).filter(Boolean))];
      let patientMap: Record<string, any> = {};
      let providerMap: Record<string, any> = {};
      if (patientIds.length > 0) {
        const { data: patients } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, email, phone")
          .in("id", patientIds);
        patientMap = Object.fromEntries((patients || []).map((p: any) => [p.id, p]));
      }
      if (providerIds.length > 0) {
        const { data: providers } = await supabase
          .from("provider_directory")
          .select("id, first_name, last_name, role")
          .in("id", providerIds);
        providerMap = Object.fromEntries((providers || []).map((p: any) => [p.id, p]));
      }
      return rows.map((r: any) => ({
        ...r,
        patient: patientMap[r.patient_id] || null,
        provider: providerMap[r.provider_id] || null,
      }));
    },
    enabled: !!user,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["prescription-patients", searchPatient],
    queryFn: async () => {
      if (!searchPatient || searchPatient.length < 2) return [];
      const { data } = await supabase
        .rpc("search_patients_for_provider", { p_search: searchPatient });
      return data || [];
    },
    enabled: isProvider && searchPatient.length >= 2,
  });

  // Multi-medication management handlers
  const handleAddMedication = () => {
    setMedicationItems((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        medication_name: "",
        dosage: "1 tablet once daily",
        instructions: "Take as directed",
        quantity: 10,
        duration_days: 7,
        refills_remaining: 0,
        times: ["Morning", "Evening"],
      }
    ]);
  };

  const handleRemoveMedication = (id: string) => {
    if (medicationItems.length <= 1) {
      toast.info("Prescription must contain at least one medication.");
      return;
    }
    setMedicationItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateMedication = (id: string, field: keyof MedicationItem, value: any) => {
    setMedicationItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // Extract a checkable strength ("500mg", "100mcg", "5ml") from a medication
  // name — the live form keeps strength in the name and frequency in the
  // dosage text, unlike PrescriptionWriter's separate fields.
  const extractStrength = (medicationName: string): string | null => {
    const m = medicationName.match(/(\d+(?:\.\d+)?)\s*(mg|g|mcg|µg|ml|units?|iu)\b/i);
    return m ? `${m[1]}${m[2].toLowerCase()}` : null;
  };

  // Dose-range check for every line (dose-check.ts + medication_dose_ranges).
  const computeDoseAlerts = (items: MedicationItem[]) => {
    const out: { medication: string; result: DoseCheckResult }[] = [];
    for (const item of items) {
      const name = item.medication_name.trim();
      if (!name) continue;
      const result = checkDose({
        medicationName: name,
        dosage: extractStrength(name) || item.dosage,
        frequency: item.dosage,
        ranges: doseRanges,
      });
      if (result.status === "low" || result.status === "high") {
        out.push({ medication: name, result });
      }
    }
    return out;
  };

  // Full interaction set: pairs inside this prescription PLUS each new drug
  // against the patient's existing active medications. Deduped by pair.
  const collectInteractions = async (patientId: string, names: string[]): Promise<DrugInteraction[]> => {
    const existing = patientId ? await getPatientActiveMedications(patientId) : [];
    const found: DrugInteraction[] = [];
    const seen = new Set<string>();
    for (const name of names) {
      const others = names.filter((n) => n !== name).concat(existing);
      const res = await checkInteractions(name, others);
      for (const inter of res) {
        const key = `${inter.drug_a}|${inter.drug_b}|${inter.severity}`.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          found.push(inter);
        }
      }
    }
    return found;
  };

  // Check drug interactions across all medications in list + allergy screening
  const runSafetyChecks = async () => {
    const names = medicationItems.map((m) => m.medication_name.trim()).filter(Boolean);

    // ALLERGY SCREENING — check against patient's recorded allergies
    if (selectedPatient && names.length > 0) {
      const allergies = await getPatientAllergies(selectedPatient.id);
      const allergyMatches = checkAllergyMatches(names, allergies);
      setAllergyAlerts(allergyMatches);
    } else {
      setAllergyAlerts([]);
    }

    // DOSE-RANGE display check (gating happens again at submit)
    setDoseAlerts(computeDoseAlerts(medicationItems));

    if (names.length < 2 && !selectedPatient) {
      setInteractionAlerts([]);
      setBlockingInteractions([]);
      return;
    }
    const interactions = selectedPatient
      ? await collectInteractions(selectedPatient.id, names)
      : await collectInteractions("", names);
    setBlockingInteractions(interactions.filter((i) => isBlocking(i.severity)));
    const alerts: string[] = [];
    interactions.forEach((inter) => {
      const text = `${inter.drug_a} + ${inter.drug_b} (${inter.severity.toUpperCase()}): ${inter.description || 'Potential interaction detected'}`;
      if (!alerts.includes(text)) alerts.push(text);
    });
    setInteractionAlerts(alerts);
  };

  const handleCreatePrescription = async () => {
    if (!user || !selectedPatient) {
      toast.error("Please select a patient");
      return;
    }

    // ALLERGY GATE: block if any prescribed med matches a known allergy,
    // unless the provider has explicitly acknowledged the override.
    const names = medicationItems.map((m) => m.medication_name.trim()).filter(Boolean);
    const allergies = await getPatientAllergies(selectedPatient.id);
    const allergyMatches = checkAllergyMatches(names, allergies);
    if (allergyMatches.length > 0 && !allergyOverride) {
      setAllergyAlerts(allergyMatches);
      toast.error(
        `ALLERGY WARNING: ${allergyMatches.map(m => `${m.medication} may trigger ${m.allergen} allergy`).join("; ")}`,
        { duration: 8000, description: "Tick the acknowledgment box to override with clinical justification." }
      );
      return;
    }

    if (medicationItems.some((m) => !m.times?.length)) {
      toast.error("Tick the time to take each medicine — Morning, Afternoon, Evening or Night");
      return;
    }
    const invalidItems = medicationItems.filter((m) => !m.medication_name.trim() || !m.dosage.trim());
    if (invalidItems.length > 0) {
      toast.error("Please fill in the medication name and dosage for all items");
      return;
    }

    // DOSE-RANGE GATE: out-of-range doses (per medication_dose_ranges) need
    // an explicit acknowledgement before the prescription can be issued.
    const freshDoseAlerts = computeDoseAlerts(medicationItems);
    setDoseAlerts(freshDoseAlerts);
    if (freshDoseAlerts.length > 0 && !doseOverride) {
      toast.error(
        `DOSE WARNING: ${freshDoseAlerts.map((a) => a.result.message).join("; ")}`,
        { duration: 8000, description: "Tick the dose acknowledgement box to proceed with clinical justification." }
      );
      return;
    }

    // INTERACTION GATE: re-check at submit (not just on blur/display).
    // Contraindicated/major pairs — within this prescription or against the
    // patient's active medications — need an explicit acknowledgement.
    const allInteractions = await collectInteractions(selectedPatient.id, names);
    const freshBlocking = allInteractions.filter((i) => isBlocking(i.severity));
    setBlockingInteractions(freshBlocking);
    if (freshBlocking.length > 0 && !interactionOverride) {
      toast.error(
        `INTERACTION WARNING: ${freshBlocking.map((i) => `${i.drug_a} + ${i.drug_b} (${i.severity.toUpperCase()})`).join("; ")}`,
        { duration: 8000, description: "Tick the interaction acknowledgement box to override with clinical justification." }
      );
      return;
    }

    // Structured override record — appended to the prescription notes AND
    // written to security_audit_log after a successful insert (below).
    const overrideLines: string[] = [];
    if (allergyMatches.length > 0 && allergyOverride) {
      overrideLines.push(
        `[SAFETY OVERRIDE ${new Date().toISOString()}] Allergy override acknowledged by prescriber: ` +
        allergyMatches.map((m) => `${m.medication} vs recorded allergy "${m.allergen}"`).join("; ")
      );
    }
    if (freshDoseAlerts.length > 0 && doseOverride) {
      overrideLines.push(
        `[SAFETY OVERRIDE ${new Date().toISOString()}] Dose-range override acknowledged by prescriber: ` +
        freshDoseAlerts.map((a) => `${a.medication}: ${a.result.message}`).join("; ")
      );
    }
    if (freshBlocking.length > 0 && interactionOverride) {
      overrideLines.push(
        `[SAFETY OVERRIDE ${new Date().toISOString()}] Interaction override acknowledged by prescriber: ` +
        freshBlocking.map((i) => `${i.drug_a} + ${i.drug_b} (${i.severity})`).join("; ")
      );
    }
    const finalNotes = [rxNotes?.trim(), ...overrideLines].filter(Boolean).join("\n") || null;

    setIsSubmitting(true);
    try {
      const rxNumber = `RX-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
      // prescribed_date is a DATE column — send YYYY-MM-DD, not a timestamp.
      const prescribedDate = new Date().toISOString().split("T")[0];

      const inserts = medicationItems.map((item) => ({
        provider_id: user.id,
        patient_id: selectedPatient.id,
        pharmacy_id: institutionId || null,
        institution_id: institutionId || null,
        prescription_number: rxNumber,
        medication_name: item.medication_name.trim(),
        dosage: item.dosage.trim(),
        instructions: withDoseTiming(item.times ?? [], item.instructions),
        quantity: item.quantity || 1,
        duration_days: item.duration_days || 7,
        refills_remaining: item.refills_remaining || 0,
        // Status CHECK only allows pending/filled/partially_filled/cancelled/expired.
        status: "pending",
        prescribed_date: prescribedDate,
        notes: finalNotes,
        // Server safety gate (Stage B): when the prescriber acknowledged a
        // blocking allergy/interaction alert, the acknowledged alert text is
        // the override reason the BEFORE INSERT trigger requires (>= 10
        // non-space chars); the trigger stamps interaction_overridden_by
        // and writes the security_audit_log row itself.
        interaction_override_reason: overrideLines.length > 0 ? overrideLines.join("\n") : null,
      }));

      const { error } = await (supabase as any)
        .from("comprehensive_prescriptions")
        .insert(inserts);

      if (error) throw error;

      // Record any acknowledged safety override in the security audit log.
      // NOTE (P3-26, verified live in Stage C2b): direct client INSERTs
      // into security_audit_log are REFUSED by RLS — the binding live
      // INSERT policies are the scoped marketplace flows and service-role
      // only, so this best-effort insert fails and is only logged. The
      // authoritative override record is written server-side by the
      // medication-screening gate (same transaction as the prescription),
      // and the override text is also appended to the prescription notes
      // above — a failure here never blocks the prescription.
      if (overrideLines.length > 0) {
        try {
          const { error: auditError } = await (supabase as any)
            .from("security_audit_log")
            .insert({
              user_id: user.id,
              event_type: "prescription_safety_override",
              event_data: {
                patient_id: selectedPatient.id,
                prescription_number: rxNumber,
                overrides: overrideLines,
                allergy_matches: allergyMatches,
                dose_alerts: freshDoseAlerts.map((a) => ({ medication: a.medication, status: a.result.status, message: a.result.message })),
                blocking_interactions: freshBlocking.map((i) => ({ drug_a: i.drug_a, drug_b: i.drug_b, severity: i.severity })),
              },
            });
          if (auditError) console.warn("security_audit_log override insert failed", auditError);
        } catch (auditErr) {
          console.warn("security_audit_log override insert failed", auditErr);
        }
      }

      toast.success(`E-Prescription issued with ${medicationItems.length} medication(s) (Rx #${rxNumber})`);
      setShowNewPrescription(false);
      setSelectedPatient(null);
      setSearchPatient("");
      setRxNotes("");
      setInteractionAlerts([]);
      setAllergyAlerts([]);
      setAllergyOverride(false);
      setDoseAlerts([]);
      setDoseOverride(false);
      setBlockingInteractions([]);
      setInteractionOverride(false);
      setMedicationItems([
        {
          id: "med-1",
          medication_name: "",
          dosage: "1 tablet twice daily (12hr)",
          instructions: "Take after meals with water",
          quantity: 10,
          duration_days: 5,
          refills_remaining: 0,
          times: ["Morning", "Evening"],
        }
      ]);
      queryClient.invalidateQueries({ queryKey: ["prescriptions"] });
    } catch (error: any) {
      console.error("Error creating multi-medication prescription:", error);
      toast.error(friendlyErrorMessage(error, "Failed to create prescription"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // The DB CHECK on comprehensive_prescriptions.status allows only
  // ('pending','filled','partially_filled','cancelled','expired') — the UI
  // bucket "active" is the display label for 'filled'. Normalize so the
  // Active/Filled filter, pill, and refill reminder actually match DB rows.
  const bucketStatus = (s: string | null | undefined) =>
    s === "filled" || !s ? "active" : s;

  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((p: any) => {
      const matchSearch =
        p.medication_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.instructions || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.prescription_number || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "all" || bucketStatus(p.status) === statusFilter;
      return matchSearch && matchStatus;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prescriptions, searchQuery, statusFilter]);

  const getStatusPill = (status: string) => {
    switch (status) {
      case "active":
      case "filled":
        return <StatusBadge tone="positive">Active / Filled</StatusBadge>;
      case "expired":
        return <StatusBadge tone="negative">Expired</StatusBadge>;
      case "pending":
        return <StatusBadge tone="warning">Pending Rx</StatusBadge>;
      case "partially_filled":
        return <StatusBadge tone="info">Partially filled</StatusBadge>;
      case "cancelled":
        return <StatusBadge tone="neutral">Cancelled</StatusBadge>;
      default:
        return <StatusBadge tone="info">{status || "Dispatched"}</StatusBadge>;
    }
  };

  // Group prescriptions by prescription_number or order ID for multi-item view
  const groupedOrders = useMemo(() => {
    const groups: Record<string, any[]> = {};
    filteredPrescriptions.forEach((p: any) => {
      const key = p.prescription_number || p.id;
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });
    return Object.entries(groups);
  }, [filteredPrescriptions]);

  const handlePrintSlip = (items: any[]) => {
    const first = items[0];
    const printWin = window.open("", "_blank");
    if (!printWin) return;

    const patientName = `${first.patient?.first_name || ""} ${first.patient?.last_name || ""}`.trim() || "Patient";
    const providerName = first.provider?.first_name || first.provider?.last_name
      ? providerDisplayName({ first_name: first.provider?.first_name, last_name: first.provider?.last_name, role: (first.provider as any)?.role })
      : "Attending Clinician / Pharmacist";
    const dateStr = new Date(first.prescribed_date).toLocaleDateString();
    const rxNo = first.prescription_number || `RX-${first.id.substring(0, 8).toUpperCase()}`;

    const itemsHtml = items.map((item, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 8px; font-weight: bold;">${idx + 1}. ${item.medication_name}</td>
        <td style="padding: 10px 8px;">${item.dosage}</td>
        <td style="padding: 10px 8px;">${item.quantity || 1} units (${item.duration_days || 7} days)</td>
        <td style="padding: 10px 8px; color: #475569;">${item.instructions || 'As directed'}</td>
      </tr>
    `).join("");

    safeDocumentWrite(printWin, `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Prescription Slip - ${rxNo}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 30px; color: #0f172a; max-width: 800px; margin: auto; }
            .header { border-bottom: 3px solid #0066f5; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 22px; font-weight: 900; color: #0066f5; }
            .rx-title { font-size: 16px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; margin-bottom: 25px; padding: 15px; background: #f8fafc; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; margin-bottom: 30px; }
            th { background: #0f172a; color: white; padding: 10px 8px; font-size: 11px; text-transform: uppercase; }
            .footer { border-top: 1px solid #cbd5e1; padding-top: 15px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; align-items: flex-end; }
            .sig-box { border-top: 1px solid #0f172a; width: 200px; text-align: center; padding-top: 5px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">DOC' O CLOCK</div>
              <div style="font-size: 12px; color: #64748b; font-weight: bold;">Digital Healthcare &amp; Pharmacy Network</div>
            </div>
            <div style="text-align: right;">
              <div class="rx-title">Official E-Prescription</div>
              <div style="font-family: monospace; font-weight: bold; color: #0066f5;">${rxNo}</div>
            </div>
          </div>

          <div class="meta-grid">
            <div><strong>Patient Name:</strong> ${patientName}</div>
            <div><strong>Date Prescribed:</strong> ${dateStr}</div>
            <div><strong>Prescriber:</strong> ${providerName}</div>
            <div><strong>Total Medications:</strong> ${items.length} item(s)</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Medication</th>
                <th>Dosage &amp; Frequency</th>
                <th>Quantity / Duration</th>
                <th>Instructions</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          ${first.notes ? `<div style="margin-bottom: 25px; font-size: 12px; padding: 10px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px;"><strong>Clinical Remarks:</strong> ${first.notes}</div>` : ""}

          <div class="footer">
            <div>
              <p>Generated securely via Doc' O Clock E-Prescribing System</p>
              <p>Verify validity at doc0clock.online/prescriptions</p>
            </div>
            <div class="sig-box">
              ${providerName}<br />
              <span style="font-size: 9px; font-weight: normal; color: #64748b;">Authorized Practitioner Signature</span>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="min-h-screen bg-canvas text-midnight font-sans transition-colors pb-16">
      {/* Top Bar */}
      <div className="doc-page-header px-4 sm:px-6 py-5">
        <div className="max-w-content mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary-500 text-white flex items-center justify-center shadow-button">
              <Pill className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-medium tracking-tight flex items-center gap-2.5 text-midnight">
                {isProvider ? "Prescription & Dispensing Board" : "My Medication Prescriptions"}
                <span className="w-2 h-2 rounded-full bg-success-500" />
              </h1>
              <p className="text-sm text-graphite-500 font-medium tracking-wide">
                {isPrescriber
                  ? "Write single or multi-medication digital prescriptions & dispense orders"
                  : isProvider
                    ? "Receive and dispense prescriptions issued by clinicians"
                    : "Track dosage instructions, active refills & digital prescriptions"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPrescriber && (
              <Dialog open={showNewPrescription} onOpenChange={setShowNewPrescription}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    <span>Write e-prescription</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border border-border rounded-card p-6">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-medium text-midnight flex items-center gap-2">
                      <Pill className="h-6 w-6 text-primary-500" />
                      Write Multi-Medication E-Prescription
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-4 py-2 text-sm">
                    {/* Patient Selector */}
                    <div>
                      <label className="font-medium text-graphite-600 uppercase text-xs">1. Select Patient *</label>
                      <input
                        className="w-full mt-2 px-4 py-2.5 rounded-xl border border-border bg-card font-medium focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        placeholder="Search patient by name or email..."
                        value={searchPatient}
                        onChange={(e) => setSearchPatient(e.target.value)}
                      />
                      {patients.length > 0 && !selectedPatient && (
                        <div className="mt-2 border rounded-xl max-h-36 overflow-y-auto bg-card shadow-card">
                          {patients.map((p: any) => (
                            <button
                              key={p.id}
                              type="button"
                              className="w-full text-left px-4 py-3 text-sm hover:bg-canvas transition-colors flex items-center justify-between border-b last:border-b-0"
                              onClick={() => {
                                setSelectedPatient({ id: p.id, name: `${p.first_name || ""} ${p.last_name || ""}`.trim() || p.email, email: p.email });
                                setSearchPatient(`${p.first_name || ""} ${p.last_name || ""}`.trim() || p.email);
                              }}
                            >
                              <div>
                                <p className="font-medium text-midnight">{p.first_name} {p.last_name}</p>
                                <p className="text-xs text-graphite-500">{p.email}</p>
                              </div>
                              <span className="text-xs font-medium text-primary-500">Select →</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {selectedPatient && (
                        <div className="mt-2 p-3 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-between">
                          <span className="font-medium text-primary-500">Patient: {selectedPatient.name}</span>
                          <button
                            type="button"
                            onClick={() => { setSelectedPatient(null); setSearchPatient(""); }}
                            className="text-xs font-medium text-error-500 hover:underline"
                          >
                            Change
                          </button>
                        </div>
                      )}
                      {/* Enterprise CDS — live allergy profile for the selected patient */}
                      {selectedPatient && (
                        <div className="mt-2">
                          <AllergyAlertSystem patientId={selectedPatient.id} compact />
                        </div>
                      )}
                      {/* Create-on-missing: search_patients_for_provider only
                          finds existing relationships — a brand-new patient
                          is created inline here and auto-selected. */}
                      {institutionId && !selectedPatient && (
                        <button
                          type="button"
                          onClick={() => setShowCreatePatient(true)}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-500 hover:underline"
                        >
                          <UserPlus className="h-3.5 w-3.5" /> New patient? Create them without leaving this page
                        </button>
                      )}
                      {institutionId && (
                        <PatientQuickCreateDialog
                          institutionId={institutionId}
                          open={showCreatePatient}
                          onOpenChange={setShowCreatePatient}
                          initialName={searchPatient}
                          onCreated={(p) => {
                            setSelectedPatient({ id: p.id, name: p.name, email: p.email || "" });
                            setSearchPatient(p.name);
                          }}
                        />
                      )}
                    </div>

                    {/* Prescribed Medication Items */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-muted-foreground uppercase">
                          2. Medications to Prescribe ({medicationItems.length} item{medicationItems.length > 1 ? 's' : ''})
                        </label>
                        <button
                          type="button"
                          onClick={handleAddMedication}
                          className="px-3 py-1 rounded-full bg-primary-500/10 hover:bg-primary-500 hover:text-white text-primary-500 font-semibold text-xs transition-all flex items-center gap-1"
                        >
                          <Plus className="h-3 w-3" /> Add Another Medication
                        </button>
                      </div>

                      {medicationItems.map((item, idx) => (
                        <div key={item.id} className="p-4 rounded-2xl border border-border bg-background/60 space-y-3 relative">
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.5 rounded-md bg-primary-500 text-white font-bold text-xs">
                              Medication #{idx + 1}
                            </span>
                            {medicationItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMedication(item.id)}
                                className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                                title="Remove medication"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="font-bold text-foreground">Medication Name *</label>
                            <input
                              className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                              placeholder="e.g. Amoxicillin 500mg"
                              value={item.medication_name}
                              onChange={(e) => {
                                handleUpdateMedication(item.id, "medication_name", e.target.value);
                              }}
                              onBlur={runSafetyChecks}
                              list={`drug-list-${item.id}`}
                            />
                            <datalist id={`drug-list-${item.id}`}>
                              {COMMON_DRUGS.map((d) => (
                                <option key={d} value={d} />
                              ))}
                            </datalist>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="font-bold text-foreground">Dosage / Frequency *</label>
                              <input
                                className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                                placeholder="1 tablet 2x daily"
                                value={item.dosage}
                                onChange={(e) => handleUpdateMedication(item.id, "dosage", e.target.value)}
                                onBlur={runSafetyChecks}
                                list={`dosage-list-${item.id}`}
                              />
                              <datalist id={`dosage-list-${item.id}`}>
                                {COMMON_DOSAGES.map((d) => (
                                  <option key={d} value={d} />
                                ))}
                              </datalist>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="font-bold text-foreground">Quantity</label>
                                <input
                                  type="number"
                                  min={1}
                                  className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                                  value={item.quantity}
                                  onChange={(e) => handleUpdateMedication(item.id, "quantity", parseInt(e.target.value) || 1)}
                                />
                              </div>
                              <div>
                                <label className="font-bold text-foreground">Days</label>
                                <input
                                  type="number"
                                  min={1}
                                  className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                                  value={item.duration_days}
                                  onChange={(e) => handleUpdateMedication(item.id, "duration_days", parseInt(e.target.value) || 1)}
                                />
                              </div>
                            </div>
                          </div>

                          <DoseTimingPicker
                            value={item.times ?? []}
                            onChange={(times) => setMedicationItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, times } : x)))}
                          />
                          <div>
                            <label className="font-bold text-foreground">Instructions *</label>
                            <input
                              className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                              placeholder="e.g. Take with a glass of water after food"
                              value={item.instructions}
                              onChange={(e) => handleUpdateMedication(item.id, "instructions", e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Enterprise CDS — interaction + high-risk screening across the whole list */}
                    <DrugInteractionAlert
                      prescribedDrugs={medicationItems.map((m) => m.medication_name.trim()).filter(Boolean)}
                    />

                    {/* Drug Interaction Alerts */}
                    {interactionAlerts.length > 0 && (
                      <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 space-y-1">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <span>Multi-Drug Interaction Warning</span>
                        </div>
                        {interactionAlerts.map((alert, i) => (
                          <p key={i} className="text-xs pl-6">• {alert}</p>
                        ))}
                      </div>
                    )}

                    {blockingInteractions.length > 0 && (
                      <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-500 text-red-900 dark:text-red-300 space-y-2">
                        <div className="flex items-center gap-2 font-bold">
                          <ShieldAlert className="h-4 w-4 text-red-600" />
                          <span>BLOCKING DRUG INTERACTION — Acknowledgement Required</span>
                        </div>
                        {blockingInteractions.map((inter, i) => (
                          <p key={i} className="text-xs pl-6 font-medium">
                            • {inter.drug_a} + {inter.drug_b} ({inter.severity.toUpperCase()})
                            {inter.clinical_effect ? ` — ${inter.clinical_effect}` : inter.description ? ` — ${inter.description}` : ""}
                          </p>
                        ))}
                        <label className="flex items-start gap-2 pl-6 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={interactionOverride}
                            onChange={(e) => setInteractionOverride(e.target.checked)}
                            className="mt-1"
                          />
                          <span className="text-xs">
                            I acknowledge this interaction risk and override with clinical justification.
                            This override will be recorded in the audit trail.
                          </span>
                        </label>
                      </div>
                    )}

                    {doseAlerts.length > 0 && (
                      <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-500 text-amber-900 dark:text-amber-300 space-y-2">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <span>DOSE OUT OF RANGE — Acknowledgement Required</span>
                        </div>
                        {doseAlerts.map((a, i) => (
                          <p key={i} className="text-xs pl-6 font-medium">• {a.result.message}</p>
                        ))}
                        <label className="flex items-start gap-2 pl-6 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={doseOverride}
                            onChange={(e) => setDoseOverride(e.target.checked)}
                            className="mt-1"
                          />
                          <span className="text-xs">
                            I acknowledge this dose is outside the usual range and proceed with clinical justification.
                            This override will be recorded in the audit trail.
                          </span>
                        </label>
                      </div>
                    )}

                    {allergyAlerts.length > 0 && (
                      <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border-2 border-red-500 text-red-900 dark:text-red-300 space-y-2">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span>ALLERGY ALERT — Prescription Blocked</span>
                        </div>
                        {allergyAlerts.map((m, i) => (
                          <p key={i} className="text-xs pl-6 font-medium">
                            • {m.medication} may trigger patient's {m.allergen} allergy
                          </p>
                        ))}
                        <label className="flex items-start gap-2 pl-6 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={allergyOverride}
                            onChange={(e) => setAllergyOverride(e.target.checked)}
                            className="mt-1"
                          />
                          <span className="text-xs">
                            I acknowledge this allergy risk and override with clinical justification.
                            This override will be recorded in the audit trail.
                          </span>
                        </label>
                      </div>
                    )}

                    {/* Overall Notes */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-muted-foreground uppercase">3. Clinical Notes / Remarks</label>
                        <TemplatePicker
                          patientName={selectedPatient?.name}
                          onInsert={(text) =>
                            setRxNotes((prev) => (prev.trim() ? `${prev.replace(/\s+$/, "")}\n${text}` : text))
                          }
                        />
                      </div>
                      <textarea
                        rows={2}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card font-medium"
                        placeholder="Additional notes, diagnosis or patient instructions..."
                        value={rxNotes}
                        onChange={(e) => setRxNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  <DialogFooter className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowNewPrescription(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-muted"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleCreatePrescription}
                      className="px-5 py-2.5 rounded-xl bg-gold hover:bg-gold-deep text-gold-ink text-xs font-semibold shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isSubmitting ? "Processing..." : `Issue E-Prescription (${medicationItems.length} Meds)`}
                    </button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Filter controls */}
        <div className="max-w-[1500px] mx-auto mt-4 flex flex-wrap items-center gap-3 px-1">
          <div className="relative min-w-[220px] flex-1 sm:flex-none">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search medication, Rx number, or instructions..."
              aria-label="Search prescriptions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-full border border-border bg-canvas-bone dark:bg-slate-900 text-xs font-medium focus:outline-none focus:border-primary-500 transition-all placeholder:text-slate-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by prescription status"
            className="px-4 py-2.5 min-h-[44px] rounded-full border border-border bg-card text-xs font-bold text-foreground focus:outline-none focus:border-primary-500"
          >
            <option value="all">All Prescriptions</option>
            <option value="active">Active / Filled</option>
            <option value="pending">Pending</option>
            <option value="partially_filled">Partially Filled</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Main Board Area */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 pt-6">
        {isLoading ? (
          <div className="space-y-4">
            <LoadingSkeleton variant="card" count={2} />
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center space-y-3">
            <p className="text-sm font-medium text-destructive">We couldn&apos;t load your prescriptions.</p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-primary-500 text-white text-xs font-semibold"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Guidance for Patients */}
            {!isProvider && filteredPrescriptions.length === 0 && (
              <SuggestionBanner
                title="No Active Prescriptions"
                description="Your prescriptions will appear here after your doctor prescribes medications during consultations."
                variant="plain"
                icon={Info}
                actions={[
                  { label: 'Book Appointment', onClick: () => navigate('/appointments'), variant: 'primary' },
                ]}
              />
            )}

            {/* Medication Safety Tip */}
            {!isProvider && filteredPrescriptions.length > 0 && (
              <HealthTipCard
                title="Take Medications as Prescribed"
                tip="Always complete the full course of antibiotics even if you feel better. Never share prescriptions with others, and store medications in a cool, dry place away from children."
                category="prevention"
                source="Pharmacy Safety Guidelines"
                dismissible={true}
              />
            )}

            {/* Refill Reminder for Patients */}
            {!isProvider && filteredPrescriptions.some((p: any) => (p.refills_remaining || 0) <= 1 && bucketStatus(p.status) === 'active') && (
              <NextStepsCard
                title="Prescription Refills Needed"
                steps={[
                  {
                    id: 'check-refills',
                    label: 'Check refills remaining',
                    description: 'Review which medications need refills soon',
                    completed: false,
                    onClick: () => setStatusFilter('active'),
                  },
                  {
                    id: 'contact-doctor',
                    label: 'Contact your doctor',
                    description: 'Request prescription renewals if needed',
                    completed: false,
                  },
                  {
                    id: 'order-refills',
                    label: 'Order refills in advance',
                    description: 'Don\'t wait until you run out completely',
                    completed: false,
                  },
                ]}
              />
            )}

            <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            {/* Refill requests queue for prescribers */}
            {isPrescriber && (
              <div className="p-4 border-b border-border">
                <RefillRequestsQueue />
              </div>
            )}
            <div className="px-5 py-4 bg-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success-600 animate-pulse" />
                  <h2 className="font-semibold text-sm text-white">Active E-Prescriptions &amp; Refills</h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-500 text-white">
                  {filteredPrescriptions.length} Records ({groupedOrders.length} Orders)
                </span>
              </div>
            </div>

            {filteredPrescriptions.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Pill}
                  title={isProvider ? "No prescriptions found" : "No prescriptions yet"}
                  description={isProvider 
                    ? "No prescription records match your current filters. Try adjusting the search or status filter."
                    : "Your medication prescriptions will appear here after your doctor prescribes them during consultations."
                  }
                  actionLabel={isProvider ? "Clear Filters" : "Find a Doctor"}
                  onAction={() => {
                    if (isProvider) {
                      setSearchQuery("");
                      setStatusFilter("all");
                    } else {
                      navigate('/search');
                    }
                  }}
                />
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[950px]">
                  <thead>
                    <tr className="text-xs font-semibold uppercase text-muted-foreground border-b border-border bg-background">
                      <th className="py-2.5 px-4 w-[240px]">Medication Profile</th>
                      <th className="py-2.5 px-3 w-[140px] text-center">Status</th>
                      <th className="py-2.5 px-3 w-[180px]">Dosage &amp; Frequency</th>
                      <th className="py-2.5 px-3 w-[170px]">Prescriber / Patient</th>
                      <th className="py-2.5 px-3 w-[110px]">Refills Left</th>
                      <th className="py-2.5 px-3 w-[130px]">Prescribed Date</th>
                      <th className="py-2.5 px-3 w-[140px] text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    {filteredPrescriptions.map((p: any) => (
                      <tr key={p.id} className="hover:bg-muted/60 transition-colors">
                        {/* Medication */}
                        <td className="py-3 px-4">
                          <div className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                            <Pill className="h-4 w-4 text-primary-500 flex-shrink-0" />
                            <span>{p.medication_name}</span>
                          </div>
                          {p.prescription_number && (
                            <span className="inline-block px-1.5 py-0.2 rounded bg-muted font-semibold tabular-nums text-xs text-slate-500 mt-0.5">
                              {p.prescription_number}
                            </span>
                          )}
                          {p.instructions && (
                            <div className="text-xs text-muted-foreground truncate max-w-[220px] mt-0.5">
                              {p.instructions}
                            </div>
                          )}
                        </td>

                        {/* Status Badge */}
                        <td className="py-3 px-3 text-center">
                          {getStatusPill(bucketStatus(p.status))}
                        </td>

                        {/* Dosage */}
                        <td className="py-3 px-3 font-semibold text-sm text-foreground">
                          <div>{p.dosage}</div>
                          <div className="text-xs text-slate-400">Qty: {p.quantity || 1} • {p.duration_days ? `${p.duration_days} days` : "As directed"}</div>
                        </td>

                        {/* Prescriber/Patient */}
                        <td className="py-3 px-3">
                          <div className="font-bold text-xs text-foreground">
                            {isProvider
                              ? `${p.patient?.first_name || ""} ${p.patient?.last_name || ""}`.trim() || "Patient"
                              : (p.provider?.first_name || p.provider?.last_name
                                ? providerDisplayName({ first_name: p.provider?.first_name, last_name: p.provider?.last_name, role: (p.provider as any)?.role })
                                : "Attending Provider")
                            }
                          </div>
                        </td>

                        {/* Refills */}
                        <td className="py-3 px-3 font-bold text-center tabular-nums">
                          <span className="px-2 py-0.5 rounded bg-muted">
                            {p.refills_remaining || 0} left
                          </span>
                        </td>

                        {/* Date */}
                        <td className="py-3 px-3 text-slate-500 tabular-nums">
                          {new Date(p.prescribed_date).toLocaleDateString()}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {!p.pharmacy_id && isPharmacistUser && (
                              <button
                                onClick={async () => {
                                  if (!institutionId) {
                                    toast.error("No pharmacy linked to your account.");
                                    return;
                                  }
                                  try {
                                    const { error } = await (supabase as any)
                                      .from("comprehensive_prescriptions")
                                      .update({ pharmacy_id: institutionId, status: "pending" })
                                      .eq("id", p.id);
                                    if (error) throw error;
                                    toast.success("Prescription claimed.");
                                    refetch();
                                  } catch (e: any) {
                                    toast.error(friendlyErrorMessage(e, "Failed to claim prescription."));
                                  }
                                }}
                                className="px-3 py-2.5 min-h-[44px] rounded-xl bg-success-700 hover:bg-success-700 text-white text-xs font-bold transition-all active:scale-95 flex items-center gap-1"
                                title="Claim this prescription for your pharmacy"
                              >
                                <CheckCircle className="h-3.5 w-3.5" />
                                <span>Claim</span>
                              </button>
                            )}
                            <button
                              onClick={() => {
                                // Find all medications in this prescription batch if part of a group
                                const batchItems = p.prescription_number
                                  ? prescriptions.filter((item: any) => item.prescription_number === p.prescription_number)
                                  : [p];
                                handlePrintSlip(batchItems);
                              }}
                              className="px-3 py-2.5 min-h-[44px] rounded-xl bg-primary-50 dark:bg-slate-800 hover:bg-primary-500 hover:text-white text-primary-500 dark:text-blue-400 text-xs font-bold transition-all active:scale-95 flex items-center gap-1"
                              title="Print full official multi-drug prescription"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              <span>Print Slip</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Prescriptions;

