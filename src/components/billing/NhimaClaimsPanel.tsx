import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FileText,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  Plus,
  Banknote,
  History,
  ShieldCheck,
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useInstitutionAffiliation } from "@/hooks/useInstitutionAffiliation";
import { toast } from "sonner";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import {
  allowedTransitions,
  buildNhimaExportCsv,
  claimOutstanding,
  diagnosisSourceLabel,
  formatKwacha,
  NHIMA_CLAIMS_CHANGED_EVENT,
  notifyNhimaClaimsChanged,
  remittancePreviewOutstanding,
  validateRemittanceInput,
  CLAIM_STATUS_LABELS,
  type ClaimStatus,
} from "@/lib/nhimaClaims";

/**
 * NHIMA Claims — the claims path for NHIMA bills (migration
 * 20261202_nhima_claims_path.sql). Bills whose insurer share belongs to
 * NHIMA are prepared into line-level claims that reconcile exactly to
 * the bill's insurance split, then worked through the lifecycle:
 * draft → submitted → acknowledged → paid / partly paid (remittances),
 * or rejected with the charges freed for a corrected claim.
 *
 * Submission note shown to staff in the panel: NHIMA has no public
 * electronic claims link for third-party systems, so "submit" here
 * means the claim is finalised and its claim file exported for the
 * facility's NHIMA channel — never a pretend live connection.
 */

interface NhimaClaim {
  id: string;
  claim_number: string | null;
  hospital_billing_id: string | null;
  patient_name: string;
  policy_number: string;
  member_number: string | null;
  status: string;
  claim_amount: number;
  claimed_amount: number | null;
  approved_amount: number | null;
  paid_amount: number | null;
  diagnosis_codes: string[] | null;
  diagnosis_text: string | null;
  diagnosis_source: string | null;
  service_date: string | null;
  submitted_at: string | null;
  acknowledged_at: string | null;
  rejection_reason: string | null;
  created_at: string;
}

interface NhimaBill {
  id: string;
  invoice_number: string;
  patient_id: string;
  total_amount: number;
  insurer_portion: number;
  patient_portion: number;
  insurance_claim_id: string | null;
  created_at: string;
}

interface ClaimLine {
  id: string;
  line_index: number;
  service_code: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  claimed_amount: number;
  diagnosis_code: string | null;
  line_status: string;
}

interface Remittance {
  id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference: string;
  created_at: string;
}

interface ClaimEvent {
  id: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
  acknowledged: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  partially_paid: "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200",
  paid: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
  rejected: "bg-destructive/10 text-destructive",
};

const GOLD_BUTTON =
  "bg-[#FFC439] text-[#001435] hover:bg-[#f0b92e] font-bold shadow-none";
const NAVY_HEADING = "text-[#003087] dark:text-sky-300";

export const NhimaClaimsPanel: React.FC = () => {
  const { institutionId, loading: affiliationLoading } = useInstitutionAffiliation();
  const [claims, setClaims] = useState<NhimaClaim[]>([]);
  const [bills, setBills] = useState<NhimaBill[]>([]);
  const [facility, setFacility] = useState<{ name: string; code: string | null }>({
    name: "",
    code: null,
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<NhimaClaim | null>(null);
  const [lines, setLines] = useState<ClaimLine[]>([]);
  const [remittances, setRemittances] = useState<Remittance[]>([]);
  const [events, setEvents] = useState<ClaimEvent[]>([]);
  const [diagInput, setDiagInput] = useState("");
  const [diagCodes, setDiagCodes] = useState<string[]>([]);
  const [diagText, setDiagText] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [remit, setRemit] = useState({
    amount: "",
    reference: "",
    method: "bank_transfer",
    date: format(new Date(), "yyyy-MM-dd"),
  });
  const [remitError, setRemitError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!institutionId) return;
    setLoading(true);
    try {
      const [claimsRes, billsRes, facilityRes] = await Promise.all([
        supabase
          .from("insurance_claims")
          .select("*")
          .eq("institution_id", institutionId)
          .or("payer_code.eq.NHIMA,insurance_provider.eq.NHIMA")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase
          .from("hospital_billing")
          .select(
            "id, invoice_number, patient_id, total_amount, insurer_portion, patient_portion, insurance_claim_id, created_at",
          )
          .eq("hospital_id", institutionId)
          .eq("insurance_provider", "NHIMA")
          .gt("insurer_portion", 0)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("healthcare_institutions")
          .select("name, accreditation_number, license_number")
          .eq("id", institutionId)
          .single(),
      ]);
      if (claimsRes.error) throw claimsRes.error;
      if (billsRes.error) throw billsRes.error;
      setClaims((claimsRes.data as unknown as NhimaClaim[]) || []);
      setBills((billsRes.data as unknown as NhimaBill[]) || []);
      if (facilityRes.data) {
        const f = facilityRes.data as {
          name: string;
          accreditation_number: string | null;
          license_number: string | null;
        };
        setFacility({ name: f.name, code: f.accreditation_number || f.license_number });
      }
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "Claims could not be loaded. Please try again."));
    } finally {
      setLoading(false);
    }
  }, [institutionId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Keep in step with claim changes made elsewhere on the same page
  // (the Revenue Cycle pipeline above can also move a claim's status).
  // Own announcements are suppressed once — the panel already refreshed
  // itself, and a self-triggered fetchAll would just flicker the lists.
  const suppressNextChangeEvent = useRef(false);
  const announceClaimChange = useCallback(() => {
    suppressNextChangeEvent.current = true;
    notifyNhimaClaimsChanged();
  }, []);
  useEffect(() => {
    const onClaimsChanged = () => {
      if (suppressNextChangeEvent.current) {
        suppressNextChangeEvent.current = false;
        return;
      }
      fetchAll();
    };
    window.addEventListener(NHIMA_CLAIMS_CHANGED_EVENT, onClaimsChanged);
    return () => window.removeEventListener(NHIMA_CLAIMS_CHANGED_EVENT, onClaimsChanged);
  }, [fetchAll]);

  const fetchClaimDetail = useCallback(async (claim: NhimaClaim) => {
    const [linesRes, remitRes, eventsRes] = await Promise.all([
      (supabase as any)
        .from("insurance_claim_lines")
        .select("*")
        .eq("claim_id", claim.id)
        .order("line_index"),
      (supabase as any)
        .from("claim_remittances")
        .select("*")
        .eq("claim_id", claim.id)
        .order("created_at", { ascending: false }),
      (supabase as any)
        .from("claim_status_events")
        .select("*")
        .eq("claim_id", claim.id)
        .order("created_at", { ascending: false }),
    ]);
    setLines((linesRes.data as ClaimLine[]) || []);
    setRemittances((remitRes.data as Remittance[]) || []);
    setEvents((eventsRes.data as ClaimEvent[]) || []);
    setDiagCodes(claim.diagnosis_codes || []);
    setDiagText(claim.diagnosis_text || "");
    setRejectReason("");
    setRemitError(null);
    setRemit({
      amount: "",
      reference: "",
      method: "bank_transfer",
      date: format(new Date(), "yyyy-MM-dd"),
    });
  }, []);

  const openClaim = async (claim: NhimaClaim) => {
    setSelected(claim);
    await fetchClaimDetail(claim);
  };

  const refreshSelected = async (claimId: string) => {
    // One parallel wave, not the old serial chain (fetchAll → claim →
    // detail ≈ 3 sequential round trips behind a spinner after every
    // action). The fresh claim row is patched into the list in place.
    const { data } = await supabase
      .from("insurance_claims")
      .select("*")
      .eq("id", claimId)
      .single();
    if (data) {
      const fresh = data as unknown as NhimaClaim;
      setSelected(fresh);
      setClaims((prev) => prev.map((c) => (c.id === claimId ? fresh : c)));
      await fetchClaimDetail(fresh);
    }
  };

  const handlePrepare = async (bill: NhimaBill) => {
    setBusy(bill.id);
    try {
      const { data, error } = await (supabase as any).rpc("prepare_insurance_claim", {
        p_billing_id: bill.id,
      });
      if (error) throw error;
      toast.success(
        data?.already_prepared
          ? "This claim was already prepared — opened below."
          : "Claim prepared from the bill. Check the lines, add diagnosis codes, then submit.",
      );
      announceClaimChange();
      if (data?.claim?.id) {
        const claim = data.claim as NhimaClaim;
        setClaims((prev) => [claim, ...prev.filter((c) => c.id !== claim.id)]);
        await openClaim(claim);
      }
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "The claim could not be prepared. Please try again."));
    } finally {
      setBusy(null);
    }
  };

  const handleSaveDiagnoses = async () => {
    if (!selected) return;
    setBusy("diag");
    try {
      const { error } = await (supabase as any).rpc("set_claim_diagnosis_codes", {
        p_claim_id: selected.id,
        p_diagnosis_codes: diagCodes,
      });
      if (error) throw error;
      toast.success("Diagnosis codes saved.");
      await refreshSelected(selected.id);
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "Diagnosis codes could not be saved."));
    } finally {
      setBusy(null);
    }
  };

  const handleSaveDiagnosisText = async () => {
    if (!selected) return;
    setBusy("diagtext");
    try {
      const { error } = await (supabase as any).rpc("set_claim_diagnosis_text", {
        p_claim_id: selected.id,
        p_text: diagText,
      });
      if (error) throw error;
      toast.success("Recorded diagnosis saved.");
      await refreshSelected(selected.id);
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "The recorded diagnosis could not be saved."));
    } finally {
      setBusy(null);
    }
  };

  const handleTransition = async (to: ClaimStatus) => {
    if (!selected) return;
    setBusy(`to-${to}`);
    try {
      const { error } = await (supabase as any).rpc("transition_insurance_claim", {
        p_claim_id: selected.id,
        p_to_status: to,
        p_note: to === "rejected" ? rejectReason : null,
      });
      if (error) throw error;
      toast.success(`Claim marked as ${CLAIM_STATUS_LABELS[to].toLowerCase()}.`);
      announceClaimChange();
      await refreshSelected(selected.id);
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "The claim status could not be changed."));
    } finally {
      setBusy(null);
    }
  };

  const handleRemittance = async () => {
    if (!selected) return;
    // Validate BEFORE the server round trip: the RPC requires a
    // remittance reference and a positive amount, and a blank reference
    // previously spun for ~30s and appeared to do nothing. The problem
    // is shown in place AND as a toast — never a silent no-op.
    const problem = validateRemittanceInput(remit);
    if (problem) {
      setRemitError(problem);
      toast.error(problem);
      return;
    }
    setRemitError(null);
    setBusy("remit");
    try {
      const { error } = await (supabase as any).rpc("record_claim_remittance", {
        p_claim_id: selected.id,
        p_amount: Number(remit.amount),
        p_reference: remit.reference.trim(),
        p_payment_method: remit.method,
        p_payment_date: remit.date,
      });
      if (error) throw error;
      toast.success("Payment recorded against this claim.");
      announceClaimChange();
      await refreshSelected(selected.id);
    } catch (err) {
      const message = friendlyErrorMessage(err, "The payment could not be recorded.");
      setRemitError(message);
      toast.error(message);
    } finally {
      setBusy(null);
    }
  };

  const handleExport = () => {
    if (!selected) return;
    const csv = buildNhimaExportCsv(selected, lines.filter((l) => l.line_status === "active"), {
      name: facility.name,
      facilityCode: facility.code,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selected.claim_number || "nhima-claim"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Claim file downloaded (NHIMA format) — send it through your facility's provider channel with the insurer.");
  };

  const claimByBill = useMemo(() => {
    const map = new Map<string, NhimaClaim>();
    for (const c of claims) {
      if (c.hospital_billing_id && !map.has(c.hospital_billing_id)) {
        map.set(c.hospital_billing_id, c);
      }
    }
    return map;
  }, [claims]);

  const summary = useMemo(() => {
    const open = claims.filter((c) => !["paid", "rejected"].includes(c.status));
    return {
      outstanding: open.reduce((s, c) => s + claimOutstanding(c), 0),
      awaiting: claims
        .filter((c) => c.status === "submitted")
        .reduce((s, c) => s + claimOutstanding(c), 0),
      paid: claims.reduce((s, c) => s + (c.paid_amount || 0), 0),
      rejectedCount: claims.filter((c) => c.status === "rejected").length,
    };
  }, [claims]);

  const visibleClaims =
    statusFilter === "all" ? claims : claims.filter((c) => c.status === statusFilter);

  const addDiagCode = () => {
    const code = diagInput.trim().toUpperCase();
    if (code && !diagCodes.includes(code)) setDiagCodes([...diagCodes, code]);
    setDiagInput("");
  };

  if (!institutionId) {
    // State-aware copy: while the workspace link is still resolving we
    // say so — the old unconditional "once your facility is linked"
    // line also flashed for linked facilities during that window.
    return (
      <div className="p-8 text-center text-xs text-muted-foreground bg-card rounded-2xl border border-border">
        {affiliationLoading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading your facility's
            insurance claims…
          </span>
        ) : (
          "This account isn't linked to a facility workspace yet. Insurance claims " +
          "for your facility will appear here once you open its workspace."
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {facility.name && (
        <p className="text-xs text-muted-foreground">
          Insurance claims for <span className="font-semibold text-foreground">{facility.name}</span>
          {facility.code ? ` · Facility code ${facility.code}` : ""}
        </p>
      )}
      {/* Summary — money is the hero */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Still owed by insurers", value: formatKwacha(summary.outstanding) },
          { label: "Waiting for acknowledgement", value: formatKwacha(summary.awaiting) },
          { label: "Paid by insurers so far", value: formatKwacha(summary.paid) },
          { label: "Rejected claims", value: String(summary.rejectedCount) },
        ].map((card) => (
          <Card key={card.label} className="rounded-2xl">
            <CardContent className="p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                {card.label}
              </p>
              <p className={`mt-1 text-2xl sm:text-3xl font-extrabold ${NAVY_HEADING}`}>
                {card.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0" />
        <p>
          There is no direct electronic link from a system like this one into the
          insurer, so submitting here finalises the claim in Doc'O Clock and downloads
          its claim file — send that file through your facility's provider channel
          with the insurer, then record the acknowledgement and payments here as
          they arrive.
        </p>
      </div>

      {/* Bills ready to claim */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className={`text-sm font-bold ${NAVY_HEADING}`}>
            Insurer bills ready to claim
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : bills.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No insurer bills yet. When a bill is created for a patient with
              insurance cover, it will appear here ready to claim.
            </p>
          ) : (
            bills.map((bill) => {
              const claim = claimByBill.get(bill.id);
              return (
                <div
                  key={bill.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">
                      {bill.invoice_number} · {format(new Date(bill.created_at), "d MMM yyyy")}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Bill {formatKwacha(bill.total_amount)} · Insurer share{" "}
                      {formatKwacha(bill.insurer_portion)} · Patient share{" "}
                      {formatKwacha(bill.patient_portion)}
                    </p>
                    {claim && (
                      <p className="text-[11px] text-muted-foreground">
                        Claim {claim.claim_number || "—"} ·{" "}
                        {CLAIM_STATUS_LABELS[claim.status] || claim.status}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className={GOLD_BUTTON}
                    disabled={busy === bill.id}
                    onClick={() => handlePrepare(bill)}
                  >
                    {busy === bill.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4 mr-1" />
                    )}
                    {claim?.status === "rejected"
                      ? "Prepare corrected claim"
                      : claim
                        ? "Open claim"
                        : "Prepare claim"}
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Claims inbox */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className={`text-sm font-bold ${NAVY_HEADING}`}>Claims inbox</CardTitle>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All claims</SelectItem>
                {Object.entries(CLAIM_STATUS_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {visibleClaims.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No claims in this view yet. Prepare one from a bill above and it will
              appear here.
            </p>
          ) : (
            visibleClaims.map((claim) => (
              <button
                key={claim.id}
                onClick={() => openClaim(claim)}
                className="w-full text-left rounded-xl border border-border bg-card p-3 hover:border-[#003087]/40 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">
                    {claim.claim_number || "Unnumbered claim"} · {claim.patient_name}
                  </span>
                  <Badge className={STATUS_STYLES[claim.status] || STATUS_STYLES.draft}>
                    {CLAIM_STATUS_LABELS[claim.status] || claim.status}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Member {claim.member_number || claim.policy_number} · Claimed{" "}
                  {formatKwacha(claim.claim_amount)} · Paid{" "}
                  {formatKwacha(claim.paid_amount || 0)} · Still owed{" "}
                  {formatKwacha(claimOutstanding(claim))}
                </p>
              </button>
            ))
          )}
        </CardContent>
      </Card>

      {/* Claim detail */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className={`text-base font-extrabold ${NAVY_HEADING}`}>
                  {selected.claim_number || "Claim"} — {selected.patient_name}
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
                {[
                  { label: "Claimed from insurer", value: formatKwacha(selected.claim_amount) },
                  { label: "Paid so far", value: formatKwacha(selected.paid_amount || 0) },
                  { label: "Still owed", value: formatKwacha(claimOutstanding(selected)) },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-border p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-xl sm:text-2xl font-extrabold text-foreground">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge className={STATUS_STYLES[selected.status] || STATUS_STYLES.draft}>
                  {CLAIM_STATUS_LABELS[selected.status] || selected.status}
                </Badge>
                <span className="text-[11px] text-muted-foreground">
                  Member {selected.member_number || selected.policy_number}
                  {selected.service_date &&
                    ` · Service date ${format(new Date(selected.service_date), "d MMM yyyy")}`}
                </span>
                <Button size="sm" variant="outline" className="ml-auto" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-1" /> Download claim file (NHIMA format)
                </Button>
              </div>

              {selected.status === "rejected" && selected.rejection_reason && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-xs text-foreground">
                  <span className="font-bold">Rejected:</span> {selected.rejection_reason}.
                  The charges on this claim have been freed — prepare a corrected claim
                  from the bill when you are ready.
                </div>
              )}

              {/* Charge lines */}
              <div>
                <p className="text-xs font-bold text-foreground mb-2">Charges on this claim</p>
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-muted/50 text-left">
                        <th className="py-2 px-3 font-semibold">Service</th>
                        <th className="py-2 px-3 font-semibold">Code</th>
                        <th className="py-2 px-3 font-semibold text-right">Qty</th>
                        <th className="py-2 px-3 font-semibold text-right">Bill amount</th>
                        <th className="py-2 px-3 font-semibold text-right">Claimed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines
                        .filter((l) => l.line_status === "active")
                        .map((line) => (
                          <tr key={line.id} className="border-t border-border">
                            <td className="py-2 px-3">{line.description}</td>
                            <td className="py-2 px-3 text-muted-foreground">
                              {line.service_code || "—"}
                            </td>
                            <td className="py-2 px-3 text-right">{line.quantity}</td>
                            <td className="py-2 px-3 text-right">
                              {formatKwacha(line.line_total)}
                            </td>
                            <td className="py-2 px-3 text-right font-semibold">
                              {formatKwacha(line.claimed_amount)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Claimed amounts add up exactly to the insurer share of the bill —{" "}
                  {formatKwacha(selected.claim_amount)}.
                </p>
              </div>

              {/* Recorded diagnosis — auto-pulled from the visit record.
                  Free text, NOT a code: it supports the code entry below. */}
              <div>
                <Label className="text-xs font-bold">Diagnosis from the visit record</Label>
                {selected.diagnosis_text ? (
                  <p className="text-[11px] text-muted-foreground mb-2">
                    {diagnosisSourceLabel(selected.diagnosis_source)}. This is the diagnosis
                    exactly as the clinician recorded it — it is not an ICD-10 code. Use it to
                    choose the right codes below.
                  </p>
                ) : (
                  <p className="text-[11px] text-muted-foreground mb-2">
                    No diagnosis was recorded for this visit, so nothing could be pulled in.
                    You can type what the clinician recorded here, and add the codes below.
                  </p>
                )}
                {selected.status === "draft" || selected.status === "submitted" ? (
                  <div className="flex gap-2 items-start">
                    <Textarea
                      value={diagText}
                      onChange={(e) => setDiagText(e.target.value)}
                      placeholder="Diagnosis as recorded at the visit"
                      className="text-xs"
                      rows={2}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === "diagtext"}
                      onClick={handleSaveDiagnosisText}
                    >
                      {busy === "diagtext" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </div>
                ) : selected.diagnosis_text ? (
                  <p className="text-xs rounded-xl border border-border bg-muted/40 p-3">
                    {selected.diagnosis_text}
                  </p>
                ) : null}
              </div>

              {/* Diagnosis codes — read-only once the claim has moved
                  past draft/submitted. Codes stay visible on the detail
                  for EVERY status (round-2 fix: on a Paid claim they
                  previously only survived in the history lines). */}
              {selected.status !== "draft" &&
                selected.status !== "submitted" &&
                (selected.diagnosis_codes?.length ?? 0) > 0 && (
                  <div>
                    <Label className="text-xs font-bold">Diagnosis codes (ICD-10)</Label>
                    <p className="text-[11px] text-muted-foreground mb-2">
                      The codes this claim was submitted with.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selected.diagnosis_codes!.map((code) => (
                        <Badge key={code} variant="secondary">
                          {code}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

              {/* Diagnosis codes — create inline when missing */}
              {(selected.status === "draft" || selected.status === "submitted") && (
                <div>
                  <Label className="text-xs font-bold">Diagnosis codes (ICD-10)</Label>
                  <p className="text-[11px] text-muted-foreground mb-2">
                    The insurer will not process a claim without at least one diagnosis code.
                    Use the recorded diagnosis above to pick the right codes.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {diagCodes.map((code) => (
                      <Badge key={code} variant="secondary" className="gap-1">
                        {code}
                        <button
                          aria-label={`Remove ${code}`}
                          onClick={() => setDiagCodes(diagCodes.filter((c) => c !== code))}
                        >
                          <XCircle className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {diagCodes.length === 0 && (
                      <span className="text-[11px] text-muted-foreground">
                        No codes yet — add the first one below.
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={diagInput}
                      onChange={(e) => setDiagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addDiagCode();
                        }
                      }}
                      placeholder="e.g. J06.9"
                      className="max-w-[180px] h-9 text-xs"
                    />
                    <Button size="sm" variant="outline" onClick={addDiagCode}>
                      <Plus className="h-4 w-4 mr-1" /> Add code
                    </Button>
                    <Button
                      size="sm"
                      className={GOLD_BUTTON}
                      disabled={busy === "diag"}
                      onClick={handleSaveDiagnoses}
                    >
                      {busy === "diag" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save codes"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Lifecycle actions */}
              <div className="flex flex-wrap gap-2">
                {allowedTransitions(selected.status).map((to) =>
                  to === "rejected" ? null : (
                    <Button
                      key={to}
                      size="sm"
                      className={GOLD_BUTTON}
                      disabled={busy === `to-${to}`}
                      onClick={() => handleTransition(to)}
                    >
                      {busy === `to-${to}` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : to === "submitted" ? (
                        <Send className="h-4 w-4 mr-1" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                      )}
                      {to === "submitted" ? "Submit claim" : "Mark acknowledged"}
                    </Button>
                  ),
                )}
              </div>

              {allowedTransitions(selected.status).includes("rejected") && (
                <div className="rounded-xl border border-border p-3 space-y-2">
                  <Label className="text-xs font-bold">If the insurer rejected this claim</Label>
                  <Textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason the insurer gave for the rejection"
                    className="text-xs"
                    rows={2}
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busy === "to-rejected"}
                    onClick={() => handleTransition("rejected")}
                  >
                    {busy === "to-rejected" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-1" />
                    )}
                    Mark rejected and free the charges
                  </Button>
                </div>
              )}

              {/* Remittance */}
              {(selected.status === "acknowledged" || selected.status === "partially_paid") && (
                <div className="rounded-xl border border-border p-3 space-y-2">
                  <p className="text-xs font-bold text-foreground flex items-center gap-1">
                    <Banknote className="h-4 w-4" /> Record a payment from the insurer
                  </p>
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[11px]">Amount paid (K)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={remit.amount}
                        onChange={(e) => {
                          setRemit({ ...remit, amount: e.target.value });
                          setRemitError(null);
                        }}
                        placeholder="0.00"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px]">
                        Remittance advice reference (required)
                      </Label>
                      <Input
                        value={remit.reference}
                        onChange={(e) => {
                          setRemit({ ...remit, reference: e.target.value });
                          setRemitError(null);
                        }}
                        placeholder="e.g. REM-2026-1187"
                        className="h-9 text-xs"
                        aria-invalid={!!remitError}
                      />
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Every payment needs its remittance reference so it can
                        be traced later.
                      </p>
                    </div>
                    <div>
                      <Label className="text-[11px]">Paid by</Label>
                      <Select
                        value={remit.method}
                        onValueChange={(v) => setRemit({ ...remit, method: v })}
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                          <SelectItem value="cheque">Cheque</SelectItem>
                          <SelectItem value="mobile_money">Mobile money</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-[11px]">Payment date</Label>
                      <Input
                        type="date"
                        value={remit.date}
                        onChange={(e) => setRemit({ ...remit, date: e.target.value })}
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>
                  {remitError && (
                    <p role="alert" className="text-[11px] font-semibold text-destructive">
                      {remitError}
                    </p>
                  )}
                  <Button
                    size="sm"
                    className={GOLD_BUTTON}
                    disabled={busy === "remit"}
                    onClick={handleRemittance}
                  >
                    {busy === "remit" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Banknote className="h-4 w-4 mr-1" />
                    )}
                    Record payment
                  </Button>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Still owed after this payment:{" "}
                    {formatKwacha(remittancePreviewOutstanding(selected, remit.amount))}
                  </p>
                </div>
              )}

              {remittances.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-foreground mb-1">Payments received</p>
                  {remittances.map((r) => (
                    <p key={r.id} className="text-[11px] text-muted-foreground">
                      {format(new Date(r.payment_date), "d MMM yyyy")} ·{" "}
                      {formatKwacha(r.amount)} · Ref {r.reference} ·{" "}
                      {r.payment_method.replace("_", " ")}
                    </p>
                  ))}
                </div>
              )}

              {events.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-foreground mb-1 flex items-center gap-1">
                    <History className="h-3.5 w-3.5" /> Claim history
                  </p>
                  {events.map((e) => (
                    <p key={e.id} className="text-[11px] text-muted-foreground">
                      {format(new Date(e.created_at), "d MMM yyyy, HH:mm")} ·{" "}
                      {e.from_status ? `${CLAIM_STATUS_LABELS[e.from_status] || e.from_status} → ` : ""}
                      {CLAIM_STATUS_LABELS[e.to_status] || e.to_status}
                      {e.note ? ` — ${e.note}` : ""}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
