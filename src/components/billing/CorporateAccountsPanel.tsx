import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Building2,
  Plus,
  Loader2,
  Banknote,
  Users,
  FileText,
  Download,
  PauseCircle,
  PlayCircle,
  Pencil,
  History,
  Search,
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useInstitutionAffiliation } from "@/hooks/useInstitutionAffiliation";
import { toast } from "sonner";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import { formatKwacha } from "@/lib/nhimaClaims";
import {
  ACCOUNT_STATUS_LABELS,
  STATEMENT_STATUS_LABELS,
  buildStatementCsv,
  statementOutstanding,
  statementPreviewOutstanding,
  validateCorporateAccountInput,
  validateStatementPaymentInput,
  type AgeingBuckets,
} from "@/lib/corporateCredit";

/**
 * Corporate Accounts — the employer credit path (migration
 * 20261204_corporate_credit_accounts.sql). A facility treats a patient
 * on account when the patient is on a company's authorised list: the
 * bill's patient share posts to the company's account instead of the
 * patient paying at the till, the credit limit is enforced by the
 * server, and the company settles against one itemised monthly
 * statement. This is a third payer path alongside the patient and the
 * insurer — insurer/NHIMA claim behaviour is untouched.
 */

interface CorporateAccount {
  id: string;
  company_name: string;
  contact_person: string | null;
  billing_email: string | null;
  billing_phone: string | null;
  credit_limit: number;
  settlement_terms_days: number;
  status: string;
  outstanding: number;
  available_credit: number;
  member_count: number;
  charge_count: number;
}

interface Member {
  id: string;
  patient_id: string;
  employee_number: string;
  is_active: boolean;
  patient_name: string;
}

interface Charge {
  id: string;
  hospital_billing_id: string;
  patient_name: string;
  employee_number: string;
  invoice_number: string;
  description: string;
  charge_date: string;
  amount: number;
  statement_id: string | null;
}

interface Statement {
  id: string;
  statement_number: string;
  period_start: string;
  period_end: string;
  due_date: string | null;
  total_amount: number;
  paid_amount: number;
  status: string;
  issued_at: string | null;
  created_at: string;
}

interface StatementPayment {
  id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference: string;
  created_at: string;
}

interface AccountEvent {
  id: string;
  event_type: string;
  detail: string | null;
  created_at: string;
}

interface OpenBill {
  id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  total_amount: number;
  patient_portion: number;
  insurer_portion: number;
  paid_amount: number;
  created_at: string;
}

interface PatientHit {
  id: string;
  name: string;
}

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
  suspended: "bg-destructive/10 text-destructive",
  open: "bg-muted text-muted-foreground",
  issued: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
  partially_paid: "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200",
  paid: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
};

const GOLD_BUTTON =
  "bg-[#FFC439] text-[#001435] hover:bg-[#f0b92e] font-bold shadow-none";
const NAVY_HEADING = "text-[#003087] dark:text-sky-300";

/**
 * RPC refusals are crafted plain language written by our own
 * migrations (e.g. the credit-limit refusal carries the available
 * credit figure the staff member needs). friendlyErrorMessage would
 * swap long ones for a generic fallback, so: show the server's words
 * when they are plainly ours, and fall back whenever anything looks
 * technical — a raw system response still never reaches the screen.
 */
function rpcErrorMessage(err: unknown, fallback: string): string {
  const raw =
    err && typeof err === "object" && "message" in err
      ? String((err as { message?: unknown }).message ?? "").trim()
      : err instanceof Error
        ? err.message.trim()
        : "";
  if (
    raw &&
    raw.length <= 400 &&
    !/PGRST\d+|PostgREST|constraint|JWT|postgres|supabase|schema cache|does not exist|permission denied|row-level/i.test(raw)
  ) {
    return raw;
  }
  return friendlyErrorMessage(err, fallback);
}

const emptyAccountForm = {
  company_name: "",
  contact_person: "",
  billing_email: "",
  billing_phone: "",
  credit_limit: "",
  settlement_terms_days: "30",
};

export const CorporateAccountsPanel: React.FC = () => {
  const { institutionId, loading: affiliationLoading } = useInstitutionAffiliation();
  const [accounts, setAccounts] = useState<CorporateAccount[]>([]);
  const [facilityName, setFacilityName] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const [accountDialog, setAccountDialog] = useState<null | { mode: "create" } | { mode: "edit"; account: CorporateAccount }>(null);
  const [accountForm, setAccountForm] = useState(emptyAccountForm);
  const [accountFormError, setAccountFormError] = useState<string | null>(null);

  const [selected, setSelected] = useState<CorporateAccount | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [events, setEvents] = useState<AccountEvent[]>([]);
  const [ageing, setAgeing] = useState<AgeingBuckets | null>(null);
  const [openBills, setOpenBills] = useState<OpenBill[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const [patientQuery, setPatientQuery] = useState("");
  const [patientHits, setPatientHits] = useState<PatientHit[]>([]);
  const [patientSearchNote, setPatientSearchNote] = useState<string | null>(null);
  const [pickedPatient, setPickedPatient] = useState<PatientHit | null>(null);
  const [employeeNumber, setEmployeeNumber] = useState("");

  const [period, setPeriod] = useState(() => ({
    start: format(new Date(), "yyyy-MM-01"),
    end: format(new Date(), "yyyy-MM-dd"),
  }));

  const [viewStatement, setViewStatement] = useState<Statement | null>(null);
  const [statementCharges, setStatementCharges] = useState<Charge[]>([]);
  const [statementPayments, setStatementPayments] = useState<StatementPayment[]>([]);
  const [payForm, setPayForm] = useState({
    amount: "",
    reference: "",
    method: "bank_transfer",
    date: format(new Date(), "yyyy-MM-dd"),
  });
  const [payError, setPayError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async (): Promise<CorporateAccount[] | null> => {
    if (!institutionId) return null;
    setLoading(true);
    try {
      const [{ data, error }, facilityRes] = await Promise.all([
        (supabase as any).rpc("corporate_accounts_overview", {
          p_institution_id: institutionId,
        }),
        supabase
          .from("healthcare_institutions")
          .select("name")
          .eq("id", institutionId)
          .single(),
      ]);
      if (error) throw error;
      const fresh = (data as CorporateAccount[]) || [];
      setAccounts(fresh);
      if (facilityRes.data) setFacilityName((facilityRes.data as { name: string }).name);
      return fresh;
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "Company accounts could not be loaded. Please try again."));
      return null;
    } finally {
      setLoading(false);
    }
  }, [institutionId]);

  /**
   * Mirror of the NHIMA panel's refreshSelected: after any mutation,
   * replace the open dialog's account snapshot with the fresh overview
   * row so the header stats (Outstanding / Available credit / Terms)
   * update in the same session instead of only on close/reopen.
   */
  const refreshSelectedAccount = (
    freshAccounts: CorporateAccount[] | null,
  ): CorporateAccount | null => {
    if (!selected) return null;
    const fresh = freshAccounts?.find((a) => a.id === selected.id);
    if (fresh) {
      setSelected(fresh);
      return fresh;
    }
    return selected;
  };

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const fetchDetail = useCallback(
    async (account: CorporateAccount) => {
      if (!institutionId) return;
      setDetailLoading(true);
      try {
        // The corporate tables are newer than the generated Database
        // types; read them through an untyped handle (same pattern as
        // the RPC calls) until the types are regenerated.
        const db = supabase as any;
        const [membersRes, chargesRes, statementsRes, eventsRes, ageingRes, billsRes] =
          await Promise.all([
            db
              .from("corporate_account_members")
              .select("id, patient_id, employee_number, is_active")
              .eq("account_id", account.id)
              .order("created_at", { ascending: true }),
            db
              .from("corporate_charges")
              .select("*")
              .eq("account_id", account.id)
              .order("charge_date", { ascending: false })
              .limit(200),
            db
              .from("corporate_statements")
              .select("*")
              .eq("account_id", account.id)
              .order("created_at", { ascending: false })
              .limit(100),
            db
              .from("corporate_account_events")
              .select("id, event_type, detail, created_at")
              .eq("account_id", account.id)
              .order("created_at", { ascending: false })
              .limit(50),
            db.rpc("corporate_account_ageing", { p_account_id: account.id }),
            db
              .from("hospital_billing")
              .select(
                "id, invoice_number, patient_id, total_amount, patient_portion, insurer_portion, paid_amount, created_at",
              )
              .eq("hospital_id", institutionId)
              .in("payment_status", ["pending", "partial"])
              .eq("corporate_portion", 0)
              .gt("patient_portion", 0)
              .order("created_at", { ascending: false })
              .limit(100),
          ]);
        if (membersRes.error) throw membersRes.error;
        if (chargesRes.error) throw chargesRes.error;
        if (statementsRes.error) throw statementsRes.error;

        const memberRows = (membersRes.data as any[]) || [];
        const billRows = (billsRes.data as any[]) || [];
        const patientIds = Array.from(
          new Set([
            ...memberRows.map((m) => m.patient_id),
            ...billRows.map((b) => b.patient_id),
          ]),
        );
        const nameById = new Map<string, string>();
        if (patientIds.length > 0) {
          const { data: profiles } = await supabase
            .from("profiles")
            .select("id, first_name, last_name")
            .in("id", patientIds);
          for (const p of (profiles as any[]) || []) {
            nameById.set(p.id, `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim() || "Patient");
          }
        }
        setMembers(
          memberRows.map((m) => ({
            ...m,
            patient_name: nameById.get(m.patient_id) || "Patient",
          })),
        );
        setCharges((chargesRes.data as Charge[]) || []);
        setStatements((statementsRes.data as Statement[]) || []);
        setEvents((eventsRes.data as AccountEvent[]) || []);
        if (!ageingRes.error && ageingRes.data) {
          const a = ageingRes.data as { ageing: AgeingBuckets };
          setAgeing(a.ageing);
        }
        setOpenBills(
          billRows.map((b) => ({ ...b, patient_name: nameById.get(b.patient_id) || "Patient" })),
        );
      } catch (err) {
        toast.error(friendlyErrorMessage(err, "This account could not be loaded. Please try again."));
      } finally {
        setDetailLoading(false);
      }
    },
    [institutionId],
  );

  const openAccount = (account: CorporateAccount) => {
    setSelected(account);
    setAgeing(null);
    setPayError(null);
    setPatientQuery("");
    setPatientHits([]);
    setPatientSearchNote(null);
    setPickedPatient(null);
    fetchDetail(account);
  };

  const totals = useMemo(() => {
    const outstanding = accounts.reduce((s, a) => s + (a.outstanding || 0), 0);
    const available = accounts.reduce((s, a) => s + Math.max(0, a.available_credit || 0), 0);
    return { outstanding, available };
  }, [accounts]);

  const runRpc = async (
    key: string,
    fn: string,
    args: Record<string, unknown>,
    success: string,
    fallback: string,
  ): Promise<boolean> => {
    setBusy(key);
    try {
      const { error } = await (supabase as any).rpc(fn, args);
      if (error) throw error;
      toast.success(success);
      const freshAccounts = await fetchAccounts();
      if (selected) {
        // Re-sync the open dialog's snapshot from the fresh overview
        // BEFORE reloading its detail, so header figures never lag a
        // mutation behind (post charge, payment, suspend, roster).
        const current = refreshSelectedAccount(freshAccounts);
        await fetchDetail(current ?? selected);
      }
      return true;
    } catch (err) {
      toast.error(rpcErrorMessage(err, fallback));
      return false;
    } finally {
      setBusy(null);
    }
  };

  const submitAccountForm = async () => {
    // Inline, before anything is sent: an untouched credit-limit field
    // must never silently become a K0.00 account (the placeholder trap
    // from the rendered pass), and terms must be typed, not assumed.
    const problem = validateCorporateAccountInput(
      accountForm,
      accountDialog?.mode === "edit" ? "edit" : "create",
    );
    if (problem) {
      setAccountFormError(problem);
      return;
    }
    setAccountFormError(null);
    const limit = Number(accountForm.credit_limit);
    const terms = parseInt(accountForm.settlement_terms_days, 10);
    if (accountDialog?.mode === "edit") {
      const ok = await runRpc(
        "account-save",
        "update_corporate_account",
        {
          p_account_id: accountDialog.account.id,
          p_company_name: accountForm.company_name,
          p_contact_person: accountForm.contact_person || null,
          p_billing_email: accountForm.billing_email || null,
          p_billing_phone: accountForm.billing_phone || null,
          p_credit_limit: limit,
          p_settlement_terms_days: terms,
        },
        "Company account updated.",
        "The account could not be updated.",
      );
      if (ok) setAccountDialog(null);
    } else {
      const ok = await runRpc(
        "account-save",
        "create_corporate_account",
        {
          p_institution_id: institutionId,
          p_company_name: accountForm.company_name,
          p_contact_person: accountForm.contact_person || null,
          p_billing_email: accountForm.billing_email || null,
          p_billing_phone: accountForm.billing_phone || null,
          p_credit_limit: limit,
          p_settlement_terms_days: terms,
        },
        "Company account opened.",
        "The account could not be opened.",
      );
      if (ok) setAccountDialog(null);
    }
  };

  const toggleStatus = async (account: CorporateAccount) => {
    const next = account.status === "active" ? "suspended" : "active";
    await runRpc(
      `status-${account.id}`,
      "set_corporate_account_status",
      { p_account_id: account.id, p_status: next, p_reason: null },
      next === "suspended" ? "Account suspended." : "Account reactivated.",
      "The account status could not be changed.",
    );
    // No manual status patch here: runRpc already re-synced `selected`
    // from the fresh overview, which carries the new status AND the
    // current figures — patching from this stale snapshot would undo it.
  };

  const searchPatients = async () => {
    const q = patientQuery.trim();
    if (q.length < 2) {
      // Never silent: say why nothing was searched (the rendered pass
      // found a search that gave no feedback at all).
      setPatientHits([]);
      setPatientSearchNote("Type at least 2 characters of the patient's name, then press Search.");
      return;
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("id, first_name, last_name")
      .or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%`)
      .limit(10);
    if (error) {
      toast.error(friendlyErrorMessage(error, "Patient search failed. Please try again."));
      return;
    }
    const hits = ((data as any[]) || []).map((p) => ({
      id: p.id,
      name: `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim() || "Patient",
    }));
    setPatientHits(hits);
    setPatientSearchNote(
      hits.length === 0
        ? `No patients at this facility match "${q}". A patient must first be registered with this facility before they can be added to a company's authorised list.`
        : null,
    );
  };

  const addMember = async () => {
    if (!selected) return;
    if (!pickedPatient) {
      toast.error("Find and pick the patient first.");
      return;
    }
    if (!employeeNumber.trim()) {
      toast.error("Enter the employee or staff number the company gave this person.");
      return;
    }
    const ok = await runRpc(
      "member-add",
      "add_corporate_member",
      {
        p_account_id: selected.id,
        p_patient_id: pickedPatient.id,
        p_employee_number: employeeNumber,
      },
      `${pickedPatient.name} added to the authorised list.`,
      "The patient could not be added to the list.",
    );
    if (ok) {
      setPickedPatient(null);
      setEmployeeNumber("");
      setPatientQuery("");
      setPatientHits([]);
      setPatientSearchNote(null);
    }
  };

  const postBill = async (bill: OpenBill) => {
    if (!selected) return;
    await runRpc(
      `post-${bill.id}`,
      "post_bill_to_corporate_account",
      { p_billing_id: bill.id, p_account_id: selected.id },
      `${formatKwacha(bill.patient_portion - bill.paid_amount)} from bill ${bill.invoice_number} posted to ${selected.company_name}.`,
      "That charge could not be posted.",
    );
  };

  const generateStatement = async () => {
    if (!selected) return;
    await runRpc(
      "statement-generate",
      "generate_corporate_statement",
      {
        p_account_id: selected.id,
        p_period_start: period.start,
        p_period_end: period.end,
      },
      "Statement prepared.",
      "The statement could not be prepared.",
    );
  };

  const openStatement = async (statement: Statement) => {
    setViewStatement(statement);
    setPayForm({
      amount: "",
      reference: "",
      method: "bank_transfer",
      date: format(new Date(), "yyyy-MM-dd"),
    });
    setPayError(null);
    try {
      const db = supabase as any;
      const [chargesRes, paymentsRes] = await Promise.all([
        db
          .from("corporate_charges")
          .select("*")
          .eq("statement_id", statement.id)
          .order("charge_date", { ascending: true }),
        db
          .from("corporate_statement_payments")
          .select("*")
          .eq("statement_id", statement.id)
          .order("created_at", { ascending: true }),
      ]);
      if (chargesRes.error) throw chargesRes.error;
      setStatementCharges((chargesRes.data as Charge[]) || []);
      setStatementPayments((paymentsRes.data as StatementPayment[]) || []);
    } catch (err) {
      toast.error(friendlyErrorMessage(err, "The statement could not be loaded."));
    }
  };

  const recordPayment = async () => {
    if (!viewStatement || !selected) return;
    const problem = validateStatementPaymentInput(payForm);
    if (problem) {
      setPayError(problem);
      return;
    }
    setPayError(null);
    setBusy("statement-pay");
    try {
      const { error } = await (supabase as any).rpc("record_corporate_statement_payment", {
        p_statement_id: viewStatement.id,
        p_amount: Number(payForm.amount),
        p_reference: payForm.reference,
        p_payment_method: payForm.method,
        p_payment_date: payForm.date,
        p_notes: null,
      });
      if (error) throw error;
      toast.success("Payment recorded.");
      const freshAccounts = await fetchAccounts();
      const current = refreshSelectedAccount(freshAccounts);
      await fetchDetail(current ?? selected);
      const { data } = await (supabase as any)
        .from("corporate_statements")
        .select("*")
        .eq("id", viewStatement.id)
        .single();
      if (data) await openStatement(data as Statement);
    } catch (err) {
      setPayError(rpcErrorMessage(err, "The payment could not be recorded."));
    } finally {
      setBusy(null);
    }
  };

  const downloadStatementCsv = () => {
    if (!viewStatement || !selected) return;
    const csv = buildStatementCsv(
      { company_name: selected.company_name },
      viewStatement,
      statementCharges,
      facilityName,
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${viewStatement.statement_number}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const memberPatientIds = useMemo(
    () => new Set(members.filter((m) => m.is_active).map((m) => m.patient_id)),
    [members],
  );
  const postableBills = useMemo(
    () =>
      openBills.filter(
        (b) => memberPatientIds.has(b.patient_id) && b.patient_portion - b.paid_amount > 0,
      ),
    [openBills, memberPatientIds],
  );

  if (affiliationLoading || loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading company accounts…
      </div>
    );
  }
  if (!institutionId) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        Company accounts appear here once your facility is linked.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className={`text-lg font-bold flex items-center gap-2 ${NAVY_HEADING}`}>
            <Building2 className="h-5 w-5" /> Corporate Accounts
          </h3>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Treat staff of known companies on account: the patient must be on the
            company&rsquo;s authorised list, charges post against the company&rsquo;s
            credit limit, and the company settles one itemised statement per period.
          </p>
        </div>
        <Button
          className={GOLD_BUTTON}
          onClick={() => {
            setAccountForm(emptyAccountForm);
            setAccountFormError(null);
            setAccountDialog({ mode: "create" });
          }}
        >
          <Plus className="h-4 w-4 mr-1" /> Open company account
        </Button>
      </div>

      {/* Money hero */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Companies owe this facility
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold mt-1">
              {formatKwacha(totals.outstanding)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Credit still available
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold mt-1">
              {formatKwacha(totals.available)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Company accounts
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold mt-1">{accounts.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Account list */}
      {accounts.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground text-sm">
            No company accounts yet. Open one for each company whose staff you treat
            on account — you will add their authorised employees next.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {accounts.map((account) => (
            <Card key={account.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  <span className="truncate">{account.company_name}</span>
                  <Badge className={STATUS_STYLES[account.status] || STATUS_STYLES.open}>
                    {ACCOUNT_STATUS_LABELS[account.status] || account.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Outstanding
                  </p>
                  <p className="text-2xl font-extrabold">{formatKwacha(account.outstanding)}</p>
                  <p className="text-xs text-muted-foreground">
                    Limit {formatKwacha(account.credit_limit)} ·{" "}
                    {formatKwacha(Math.max(0, account.available_credit))} available ·{" "}
                    {account.settlement_terms_days}-day terms · {account.member_count}{" "}
                    authorised {account.member_count === 1 ? "employee" : "employees"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className={GOLD_BUTTON} onClick={() => openAccount(account)}>
                    Open account
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setAccountForm({
                        company_name: account.company_name,
                        contact_person: account.contact_person || "",
                        billing_email: account.billing_email || "",
                        billing_phone: account.billing_phone || "",
                        credit_limit: String(account.credit_limit),
                        settlement_terms_days: String(account.settlement_terms_days),
                      });
                      setAccountFormError(null);
                      setAccountDialog({ mode: "edit", account });
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === `status-${account.id}`}
                    onClick={() => toggleStatus(account)}
                  >
                    {account.status === "active" ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5 mr-1" /> Suspend
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5 mr-1" /> Reactivate
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create / edit account dialog */}
      <Dialog open={!!accountDialog} onOpenChange={(open) => !open && setAccountDialog(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {accountDialog?.mode === "edit" ? "Edit company account" : "Open company account"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Company name</Label>
              <Input
                value={accountForm.company_name}
                onChange={(e) => setAccountForm({ ...accountForm, company_name: e.target.value })}
                placeholder="e.g. Zambeef Products Plc"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Contact person</Label>
                <Input
                  value={accountForm.contact_person}
                  onChange={(e) => setAccountForm({ ...accountForm, contact_person: e.target.value })}
                  placeholder="HR / accounts contact"
                />
              </div>
              <div>
                <Label>Billing phone</Label>
                <Input
                  value={accountForm.billing_phone}
                  onChange={(e) => setAccountForm({ ...accountForm, billing_phone: e.target.value })}
                  placeholder="+260…"
                />
              </div>
            </div>
            <div>
              <Label>Billing email</Label>
              <Input
                type="email"
                value={accountForm.billing_email}
                onChange={(e) => setAccountForm({ ...accountForm, billing_email: e.target.value })}
                placeholder="accounts@company.co.zm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Credit limit (ZMW)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={accountForm.credit_limit}
                  onChange={(e) => setAccountForm({ ...accountForm, credit_limit: e.target.value })}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  The most this facility will treat on account for this company, in
                  kwacha. Type the limit the company has agreed.
                </p>
              </div>
              <div>
                <Label>Settlement terms (days)</Label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={accountForm.settlement_terms_days}
                  onChange={(e) =>
                    setAccountForm({ ...accountForm, settlement_terms_days: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How many days the company has to pay each statement after it is
                  issued.
                </p>
              </div>
            </div>
            {accountFormError && (
              <p role="alert" className="text-sm text-destructive font-medium">
                {accountFormError}
              </p>
            )}
            <Button className={`${GOLD_BUTTON} w-full`} disabled={busy === "account-save"} onClick={submitAccountForm}>
              {busy === "account-save" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {accountDialog?.mode === "edit" ? "Save changes" : "Open account"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Account detail dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selected.company_name}
                  <Badge className={STATUS_STYLES[selected.status] || STATUS_STYLES.open}>
                    {ACCOUNT_STATUS_LABELS[selected.status] || selected.status}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              {detailLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
                  <Loader2 className="h-5 w-5 animate-spin" /> Loading account…
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Outstanding</p>
                      <p className="text-2xl font-extrabold">{formatKwacha(selected.outstanding)}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Available credit</p>
                      <p className="text-2xl font-extrabold">{formatKwacha(Math.max(0, selected.available_credit))}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Credit limit</p>
                      <p className="text-2xl font-extrabold">{formatKwacha(selected.credit_limit)}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Terms</p>
                      <p className="text-2xl font-extrabold">{`${selected.settlement_terms_days} days`}</p>
                    </div>
                  </div>

                  {ageing && (
                    <div>
                      <h4 className={`font-bold mb-2 ${NAVY_HEADING}`}>Ageing of the balance</h4>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                        <div className="rounded-lg bg-muted/60 dark:bg-muted/20 p-3">
                          <p className="text-muted-foreground text-xs">Current (0–30 days)</p>
                          <p className="font-bold text-base">{formatKwacha(ageing.current)}</p>
                        </div>
                        <div className="rounded-lg bg-muted/60 dark:bg-muted/20 p-3">
                          <p className="text-muted-foreground text-xs">31–60 days</p>
                          <p className="font-bold text-base">{formatKwacha(ageing.days_31_60)}</p>
                        </div>
                        <div className="rounded-lg bg-muted/60 dark:bg-muted/20 p-3">
                          <p className="text-muted-foreground text-xs">61–90 days</p>
                          <p className="font-bold text-base">{formatKwacha(ageing.days_61_90)}</p>
                        </div>
                        <div className="rounded-lg bg-muted/60 dark:bg-muted/20 p-3">
                          <p className="text-muted-foreground text-xs">90+ days</p>
                          <p className="font-bold text-base">{formatKwacha(ageing.days_90_plus)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Roster */}
                  <div>
                    <h4 className={`font-bold mb-2 flex items-center gap-2 ${NAVY_HEADING}`}>
                      <Users className="h-4 w-4" /> Authorised list
                    </h4>
                    {members.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nobody is on this company&rsquo;s list yet. Add the employees the
                        company has authorised — only they can be treated on account.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border rounded-lg border border-border">
                        {members.map((m) => (
                          <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span>
                              <span className="font-semibold">{m.patient_name}</span>{" "}
                              <span className="text-muted-foreground">
                                · Employee no. {m.employee_number}
                              </span>
                            </span>
                            <span className="flex items-center gap-2">
                              <Badge className={m.is_active ? STATUS_STYLES.active : STATUS_STYLES.open}>
                                {m.is_active ? "Active" : "Inactive"}
                              </Badge>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={busy === `member-toggle-${m.id}`}
                                onClick={() =>
                                  runRpc(
                                    `member-toggle-${m.id}`,
                                    "set_corporate_member_active",
                                    { p_member_id: m.id, p_is_active: !m.is_active },
                                    m.is_active ? "Cover deactivated." : "Cover reactivated.",
                                    "The list entry could not be updated.",
                                  )
                                }
                              >
                                {m.is_active ? "Deactivate" : "Reactivate"}
                              </Button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-2">
                      <div className="relative">
                        <Input
                          value={pickedPatient ? pickedPatient.name : patientQuery}
                          onChange={(e) => {
                            setPickedPatient(null);
                            setPatientSearchNote(null);
                            setPatientQuery(e.target.value);
                          }}
                          onKeyDown={(e) => e.key === "Enter" && searchPatients()}
                          placeholder="Search the patient by name, then press Enter"
                        />
                        {patientHits.length > 0 && !pickedPatient && (
                          <div className="absolute z-10 mt-1 w-full rounded-md border border-border bg-card shadow-md max-h-48 overflow-y-auto">
                            {patientHits.map((hit) => (
                              <button
                                key={hit.id}
                                className="block w-full text-left px-3 py-2 text-sm hover:bg-muted"
                                onClick={() => {
                                  setPickedPatient(hit);
                                  setPatientHits([]);
                                  setPatientSearchNote(null);
                                }}
                              >
                                {hit.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <Button variant="outline" onClick={searchPatients}>
                        <Search className="h-4 w-4 mr-1" /> Search
                      </Button>
                    </div>
                    {patientSearchNote && !pickedPatient && (
                      <p className="mt-2 text-sm text-muted-foreground">{patientSearchNote}</p>
                    )}
                    <div className="mt-2 flex flex-col sm:flex-row gap-2">
                      <Input
                        value={employeeNumber}
                        onChange={(e) => setEmployeeNumber(e.target.value)}
                        placeholder="Employee / staff number"
                        className="sm:max-w-xs"
                      />
                      <Button className={GOLD_BUTTON} disabled={busy === "member-add"} onClick={addMember}>
                        <Plus className="h-4 w-4 mr-1" /> Add to list
                      </Button>
                    </div>
                  </div>

                  {/* Post a bill */}
                  <div>
                    <h4 className={`font-bold mb-2 flex items-center gap-2 ${NAVY_HEADING}`}>
                      <Banknote className="h-4 w-4" /> Bills that can go on this account
                    </h4>
                    {selected.status !== "active" ? (
                      <p className="text-sm text-muted-foreground">
                        This account is suspended, so no new charges can go on it.
                      </p>
                    ) : postableBills.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No open bills for authorised employees right now. Bills appear here
                        when a listed employee has a bill with a patient share still to pay.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border rounded-lg border border-border">
                        {postableBills.map((bill) => (
                          <li key={bill.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span>
                              <span className="font-semibold">{bill.patient_name}</span>{" "}
                              <span className="text-muted-foreground">
                                · Bill {bill.invoice_number} · total {formatKwacha(bill.total_amount)}
                                {bill.insurer_portion > 0
                                  ? ` · insurer pays ${formatKwacha(bill.insurer_portion)}`
                                  : ""}
                              </span>
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="font-bold">
                                {formatKwacha(bill.patient_portion - bill.paid_amount)} on account
                              </span>
                              <Button
                                size="sm"
                                className={GOLD_BUTTON}
                                disabled={busy === `post-${bill.id}`}
                                onClick={() => postBill(bill)}
                              >
                                Post to account
                              </Button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Charges */}
                  <div>
                    <h4 className={`font-bold mb-2 ${NAVY_HEADING}`}>Charges on this account</h4>
                    {charges.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No charges posted yet.</p>
                    ) : (
                      <ul className="divide-y divide-border rounded-lg border border-border">
                        {charges.map((c) => (
                          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span>
                              <span className="font-semibold">{c.patient_name}</span>{" "}
                              <span className="text-muted-foreground">
                                · {c.invoice_number} · {format(new Date(c.charge_date), "d MMM yyyy")} ·{" "}
                                {c.statement_id ? "On a statement" : "Not yet on a statement"}
                              </span>
                            </span>
                            <span className="font-bold">{formatKwacha(c.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Statements */}
                  <div>
                    <h4 className={`font-bold mb-2 flex items-center gap-2 ${NAVY_HEADING}`}>
                      <FileText className="h-4 w-4" /> Statements
                    </h4>
                    <div className="flex flex-wrap items-end gap-2 mb-3">
                      <div>
                        <Label>Period start</Label>
                        <Input
                          type="date"
                          value={period.start}
                          onChange={(e) => setPeriod({ ...period, start: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label>Period end</Label>
                        <Input
                          type="date"
                          value={period.end}
                          onChange={(e) => setPeriod({ ...period, end: e.target.value })}
                        />
                      </div>
                      <Button
                        className={GOLD_BUTTON}
                        disabled={busy === "statement-generate"}
                        onClick={generateStatement}
                      >
                        Prepare statement
                      </Button>
                    </div>
                    {statements.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No statements yet. Prepare one to gather a period&rsquo;s charges into
                        a single bill for the company.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border rounded-lg border border-border">
                        {statements.map((s) => (
                          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span>
                              <span className="font-semibold">{s.statement_number}</span>{" "}
                              <span className="text-muted-foreground">
                                · {format(new Date(s.period_start), "d MMM")} –{" "}
                                {format(new Date(s.period_end), "d MMM yyyy")} · total{" "}
                                {formatKwacha(s.total_amount)} · owed{" "}
                                {formatKwacha(statementOutstanding(s))}
                              </span>
                            </span>
                            <span className="flex items-center gap-2">
                              <Badge className={STATUS_STYLES[s.status] || STATUS_STYLES.open}>
                                {STATEMENT_STATUS_LABELS[s.status] || s.status}
                              </Badge>
                              {s.status === "open" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={busy === `issue-${s.id}`}
                                  onClick={() =>
                                    runRpc(
                                      `issue-${s.id}`,
                                      "issue_corporate_statement",
                                      { p_statement_id: s.id },
                                      "Statement issued.",
                                      "The statement could not be issued.",
                                    )
                                  }
                                >
                                  Issue to company
                                </Button>
                              )}
                              <Button size="sm" variant="outline" onClick={() => openStatement(s)}>
                                View
                              </Button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* History */}
                  <div>
                    <h4 className={`font-bold mb-2 flex items-center gap-2 ${NAVY_HEADING}`}>
                      <History className="h-4 w-4" /> Account history
                    </h4>
                    {events.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
                    ) : (
                      <ul className="space-y-1 text-sm">
                        {events.map((e) => (
                          <li key={e.id} className="text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {format(new Date(e.created_at), "d MMM yyyy, HH:mm")}
                            </span>{" "}
                            — {e.detail}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Statement detail dialog */}
      <Dialog open={!!viewStatement} onOpenChange={(open) => !open && setViewStatement(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {viewStatement && selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  Statement {viewStatement.statement_number}
                  <Badge className={STATUS_STYLES[viewStatement.status] || STATUS_STYLES.open}>
                    {STATEMENT_STATUS_LABELS[viewStatement.status] || viewStatement.status}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-5">
                <p className="text-sm text-muted-foreground">
                  {selected.company_name} ·{" "}
                  {format(new Date(viewStatement.period_start), "d MMM yyyy")} –{" "}
                  {format(new Date(viewStatement.period_end), "d MMM yyyy")}
                  {viewStatement.due_date
                    ? ` · Due ${format(new Date(viewStatement.due_date), "d MMM yyyy")}`
                    : ""}
                </p>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {statementCharges.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span>
                        <span className="font-semibold">{c.patient_name}</span>{" "}
                        <span className="text-muted-foreground">
                          · Employee no. {c.employee_number} · {c.invoice_number} ·{" "}
                          {format(new Date(c.charge_date), "d MMM yyyy")}
                        </span>
                        <span className="block text-muted-foreground">{c.description}</span>
                      </span>
                      <span className="font-bold">{formatKwacha(c.amount)}</span>
                    </li>
                  ))}
                </ul>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Total</p>
                    <p className="text-xl font-extrabold">{formatKwacha(viewStatement.total_amount)}</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Paid</p>
                    <p className="text-xl font-extrabold">{formatKwacha(viewStatement.paid_amount)}</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Still owed</p>
                    <p className="text-xl font-extrabold">{formatKwacha(statementOutstanding(viewStatement))}</p>
                  </div>
                </div>

                {statementPayments.length > 0 && (
                  <div>
                    <h4 className={`font-bold mb-2 ${NAVY_HEADING}`}>Payments received</h4>
                    <ul className="space-y-1 text-sm">
                      {statementPayments.map((p) => (
                        <li key={p.id} className="text-muted-foreground">
                          <span className="font-medium text-foreground">
                            {formatKwacha(p.amount)}
                          </span>{" "}
                          · {format(new Date(p.payment_date), "d MMM yyyy")} · ref {p.reference}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {viewStatement.status !== "paid" && viewStatement.status !== "open" && (
                  <div className="space-y-2 rounded-lg border border-border p-3">
                    <h4 className={`font-bold ${NAVY_HEADING}`}>Record a payment</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <Label>Amount (ZMW)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={payForm.amount}
                          onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label>Payment reference (required)</Label>
                        <Input
                          value={payForm.reference}
                          onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })}
                          placeholder="Bank / transfer reference"
                        />
                      </div>
                      <div>
                        <Label>Method</Label>
                        <Select
                          value={payForm.method}
                          onValueChange={(v) => setPayForm({ ...payForm, method: v })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                            <SelectItem value="cheque">Cheque</SelectItem>
                            <SelectItem value="mobile_money">Mobile money</SelectItem>
                            <SelectItem value="cash">Cash</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={payForm.date}
                          onChange={(e) => setPayForm({ ...payForm, date: e.target.value })}
                        />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Still owed after this payment:{" "}
                      <span className="font-bold text-foreground">
                        {formatKwacha(statementPreviewOutstanding(viewStatement, payForm.amount))}
                      </span>
                    </p>
                    {payError && (
                      <p role="alert" className="text-sm text-destructive font-medium">
                        {payError}
                      </p>
                    )}
                    <Button className={GOLD_BUTTON} disabled={busy === "statement-pay"} onClick={recordPayment}>
                      {busy === "statement-pay" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                      Record payment
                    </Button>
                  </div>
                )}
                {viewStatement.status === "open" && (
                  <p className="text-sm text-muted-foreground">
                    Issue this statement to the company before recording payments against it.
                  </p>
                )}

                <Button variant="outline" onClick={downloadStatementCsv}>
                  <Download className="h-4 w-4 mr-1" /> Download statement (CSV)
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CorporateAccountsPanel;
