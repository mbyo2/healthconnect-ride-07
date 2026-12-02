import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clock, CheckCircle2, FileText, Banknote, Plus, Loader2 } from 'lucide-react';
import { ListSkeleton } from '@/components/ui/list-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useHospitalModule } from '@/hooks/useHospitalModule';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { EntitySelect, type EntityOption } from '@/components/ui/EntitySelect';
import { InsurerQuickCreateDialog } from './InsurerQuickCreateDialog';
import { useInstitutionTeam } from '@/hooks/useInstitutionTeam';
import { friendlyErrorMessage } from '@/utils/friendly-error';
import { buildTpaClaimInsert, insurerSearchOrFilter } from '@/lib/tpaClaims';
import { InstitutionPatientPicker } from './InstitutionPatientPicker';
import type { InstitutionPatient } from '@/lib/patients';

export const InsuranceTPA = ({ hospital }: { hospital: any }) => {
  const { user } = useAuth();
  // Payers (W4): the insurer directory is platform-admin managed; admins
  // get create-on-missing, everyone else can still type the name.
  const { isPlatformAdmin } = useInstitutionTeam(null);

  const searchInsurers = async (term: string): Promise<EntityOption[]> => {
    let query = (supabase.from('insurance_providers' as any) as any)
      .select('id, name, code')
      .eq('is_active', true)
      .order('name')
      .limit(25);
    // Match the payer CODE as well as the name: NHIMA's directory name
    // is "National Health Insurance Management Authority", so a
    // name-only search for "NHIMA" returned no rows and the picker
    // reported "No insurer matches 'NHIMA'" (round-3 fix).
    const orFilter = insurerSearchOrFilter(term);
    if (orFilter) query = query.or(orFilter);
    const { data } = await query;
    return ((data as any[]) || []).map((p) => ({
      id: p.id,
      label: p.name,
      sublabel: p.code || undefined,
    }));
  };
  const [showNewClaim, setShowNewClaim] = useState(false);
  const [showInvoicePicker, setShowInvoicePicker] = useState(false);
  const [unpaidInvoices, setUnpaidInvoices] = useState<any[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [linkedInvoiceId, setLinkedInvoiceId] = useState<string | null>(null);
  // PW-11: manual claims pick the patient from the roster picker so the
  // claim always stores the master patient_id.
  const [selectedPatient, setSelectedPatient] = useState<InstitutionPatient | null>(null);
  const [patientOpenBills, setPatientOpenBills] = useState<any[]>([]);
  const [linkedPatientId, setLinkedPatientId] = useState<string | null>(null);
  // Adjudication (approve/pay with insurer's settled amount)
  const [adjudicating, setAdjudicating] = useState<any>(null);
  const [approvedAmount, setApprovedAmount] = useState('');
  const [adjudicateStatus, setAdjudicateStatus] = useState<'approved' | 'paid'>('approved');

  const openAdjudicate = (claim: any, status: 'approved' | 'paid') => {
    setAdjudicating(claim);
    setAdjudicateStatus(status);
    setApprovedAmount(String(claim.claim_amount ?? ''));
  };

  const confirmAdjudicate = async () => {
    if (!adjudicating) return;
    const amt = Number(approvedAmount);
    if (!(amt >= 0)) {
      toast.error('Enter the insurer-approved amount');
      return;
    }
    try {
      const { error: err } = await (supabase.from('insurance_claims' as any) as any)
        .update({ approved_amount: amt, status: adjudicateStatus, processed_at: new Date().toISOString() })
        .eq('id', adjudicating.id);
      if (err) throw err;
      const prevStatus = adjudicating.status;
      const updated = { ...adjudicating, approved_amount: amt, status: adjudicateStatus };
      setAdjudicating(null);
      // Reuse the settlement path so the linked bill is updated.
      await setStatus(updated, adjudicateStatus, prevStatus);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, 'Failed to record adjudication'));
    }
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Inline, persistent create-claim error (round-3 fix): a failed
  // submission must say so inside the dialog, in plain language —
  // never spin and silently re-enable (the phantom-column failure
  // looked exactly like that to the user).
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [claimForm, setClaimForm] = useState({
    patient_name: '',
    insurance_provider: '',
    policy_number: '',
    claim_amount: '',
    pre_auth_number: '',
    diagnosis: '',
    admission_date: '',
    discharge_date: '',
  });

  // Billing → insurance handoff: raise a claim straight from an unpaid
  // invoice so billers never retype patient, amount or admission context.
  const openInvoicePicker = async () => {
    setShowInvoicePicker(true);
    setLoadingInvoices(true);
    try {
      const { data } = await (supabase.from('hospital_billing' as any) as any)
        .select('id, invoice_number, total_amount, balance, payment_status, patient_id, patient:profiles!patient_id(first_name, last_name), admission:hospital_admissions!admission_id(admission_date, discharge_date, diagnosis)')
        .eq('hospital_id', hospital.id)
        .neq('payment_status', 'paid')
        .order('created_at', { ascending: false })
        .limit(100);
      setUnpaidInvoices(data || []);
    } catch (e) {
      console.error('Failed to load invoices for claims:', e);
      setUnpaidInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  const handlePatientPick = async (patient: InstitutionPatient | null) => {
    setSelectedPatient(patient);
    setPatientOpenBills([]);
    if (!patient) {
      setLinkedPatientId(null);
      setClaimForm((f) => ({ ...f, patient_name: '' }));
      return;
    }
    setLinkedPatientId(patient.id);
    setClaimForm((f) => ({ ...f, patient_name: patient.name }));
    try {
      const { data } = await (supabase.from('hospital_billing' as any) as any)
        .select('id, invoice_number, total_amount, balance, payment_status')
        .eq('hospital_id', hospital.id)
        .eq('patient_id', patient.id)
        .neq('payment_status', 'paid')
        .order('created_at', { ascending: false })
        .limit(25);
      setPatientOpenBills(data || []);
    } catch {
      setPatientOpenBills([]);
    }
  };

  const raiseFromInvoice = (inv: any) => {
    const adm = Array.isArray(inv.admission) ? inv.admission[0] : inv.admission;
    setLinkedInvoiceId(inv.id);
    setLinkedPatientId(inv.patient_id || null);
    setSelectedPatient(inv.patient_id ? ({
      id: inv.patient_id,
      firstName: inv.patient?.first_name || '',
      lastName: inv.patient?.last_name || '',
      name: [inv.patient?.first_name, inv.patient?.last_name].filter(Boolean).join(' '),
      email: null, phone: null, dateOfBirth: null, onRoster: true, source: null,
    } as InstitutionPatient) : null);
    setClaimForm({
      patient_name: [inv.patient?.first_name, inv.patient?.last_name].filter(Boolean).join(' ') || '',
      insurance_provider: '',
      policy_number: '',
      claim_amount: String(inv.balance ?? inv.total_amount ?? ''),
      pre_auth_number: '',
      diagnosis: adm?.diagnosis || '',
      admission_date: (adm?.admission_date || '').split('T')[0],
      discharge_date: (adm?.discharge_date || '').split('T')[0],
    });
    setShowInvoicePicker(false);
    setShowNewClaim(true);
  };
  const { data: claims, loading, error, refresh } = useHospitalModule<any>(
    'insurance_claims', 'institution_id', hospital?.id, { orderBy: 'created_at', ascending: false }
  );

  // Claim adjudications settle bills — reflect them the moment they land.
  useEffect(() => {
    if (!hospital?.id) return;
    const channel = supabase
      .channel(`insurance-claims-live-${hospital.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'insurance_claims', filter: `institution_id=eq.${hospital.id}` },
        () => refresh()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [hospital?.id, refresh]);

  const open = claims.filter(c => ['draft', 'submitted', 'processing', 'pending'].includes(c.status));
  const settled = claims.filter(c => ['paid', 'approved'].includes(c.status));
  const disputed = claims.filter(c => ['disputed', 'rejected'].includes(c.status));
  const receivable = claims
    .filter(c => !['paid'].includes(c.status))
    .reduce((s, c) => s + Number(c.claim_amount || 0), 0);

  const handleNewClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!linkedPatientId) {
      setSubmitError('Select a patient first — pick them from the list, or create their record right here.');
      toast.error('Select a patient first — pick them from the list, or create their record right here.');
      return;
    }
    if (!claimForm.patient_name || !claimForm.insurance_provider || !claimForm.claim_amount) {
      setSubmitError('Please fill in the patient name, insurance provider and claim amount.');
      toast.error('Please fill required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      // Payload built by buildTpaClaimInsert — every key is a real
      // insurance_claims column (the previous hand-written payload
      // named phantom columns and PostgREST rejected every submission
      // with PGRST204; no claim was ever created).
      const { error: err } = await (supabase.from('insurance_claims' as any) as any).insert(
        buildTpaClaimInsert({
          form: claimForm,
          institutionId: hospital.id,
          createdBy: user?.id,
          patientId: linkedPatientId,
          invoiceId: linkedInvoiceId,
        })
      );
      if (err) throw err;
      toast.success(
        linkedInvoiceId ? 'Insurance claim created as draft and linked to the invoice' : 'Insurance claim created as draft'
      );
      setShowNewClaim(false);
      setLinkedInvoiceId(null);
      setLinkedPatientId(null);
      setSelectedPatient(null);
      setPatientOpenBills([]);
      setClaimForm({ patient_name: '', insurance_provider: '', policy_number: '', claim_amount: '', pre_auth_number: '', diagnosis: '', admission_date: '', discharge_date: '' });
      refresh();
    } catch (e: any) {
      const message = friendlyErrorMessage(e, 'Failed to create claim');
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const SETTLED = ['paid', 'approved'];
  const setStatus = async (row: any, status: string, prevStatus?: string) => {
    try {
      const patch: any = { status };
      if (status === 'submitted') patch.submitted_at = new Date().toISOString();
      if (['paid', 'approved', 'rejected'].includes(status)) patch.processed_at = new Date().toISOString();
      const { error: err } = await (supabase.from('insurance_claims' as any) as any).update(patch).eq('id', row.id);
      if (err) throw err;

      // Claim paid → settle it against the linked hospital bill so the
      // invoice balance stays truthful (settles in full when covered).
      // Idempotency: a claim settles its bill exactly once — moving between
      // settled states (approved → paid) must not decrement twice.
      // The hospital-bill link is hospital_billing_id (invoice_id FKs to
      // the separate billing_invoices table — round-3 fix); invoice_id
      // remains a legacy fallback for older rows.
      const wasSettled = SETTLED.includes(prevStatus ?? row.status);
      const linkedBillId = row.hospital_billing_id || row.invoice_id;
      if ((status === 'paid' || status === 'approved') && !wasSettled && linkedBillId && Number(row.approved_amount || 0) > 0) {
        try {
          const { data: bill } = await (supabase.from('hospital_billing' as any) as any)
            .select('id, balance, total_amount, paid_amount')
            .eq('id', linkedBillId)
            .maybeSingle();
          if (bill) {
            const approved = Number(row.approved_amount);
            const nextBalance = Math.max(Number(bill.balance ?? bill.total_amount ?? 0) - approved, 0);
            await (supabase.from('hospital_billing' as any) as any)
              .update({
                balance: nextBalance,
                // Accumulate — never clobber cash/card payments already on the bill.
                paid_amount: Number(bill.paid_amount || 0) + approved,
                payment_status: nextBalance <= 0 ? 'paid' : 'partial',
              })
              .eq('id', linkedBillId);
            toast.success(`Claim ${status} — K${approved.toLocaleString()} applied to the invoice`);
            refresh();
            return;
          }
        } catch (billErr) {
          console.error('Bill settlement failed (non-fatal):', billErr);
        }
      }

      toast.success(`Claim ${status}`);
      refresh();
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, 'Failed to update claim'));
    }
  };

  const ClaimCard = ({ c }: { c: any }) => (
    <Card key={c.id}>
      <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-foreground">{c.patient_name || 'Patient'}</span>
            <Badge
              variant={['paid', 'approved'].includes(c.status) ? 'default' : ['rejected', 'disputed'].includes(c.status) ? 'destructive' : 'secondary'}
              className="text-xs capitalize"
            >
              {c.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {c.insurance_provider || 'Insurer'}{c.policy_number ? ` (${c.policy_number})` : ''} • Claimed: K{Number(c.claim_amount || 0).toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            {c.submitted_at ? `Submitted ${new Date(c.submitted_at).toLocaleDateString()}` : 'Not submitted'}
            {Number(c.approved_amount || 0) > 0 ? ` • Approved: K${Number(c.approved_amount).toLocaleString()}` : ''}
            {c.rejection_reason ? ` • ${c.rejection_reason}` : ''}
          </p>
        </div>
        <div className="flex gap-1">
          {['draft', 'pending'].includes(c.status) && (
            <Button size="sm" className="text-xs" onClick={() => setStatus(c, 'submitted')}>Submit</Button>
          )}
          {['submitted', 'processing'].includes(c.status) && (
            <>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => openAdjudicate(c, 'approved')}>Approve</Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => openAdjudicate(c, 'paid')}>Mark Paid</Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Insurance & TPA Management</h3>
          <p className="text-sm text-muted-foreground">Claims processing and settlement tracking</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={refresh}>Refresh</Button>
          <Button size="sm" variant="outline" onClick={openInvoicePicker} className="gap-1">
            <FileText className="h-4 w-4" /> From Invoice
          </Button>
          <Button size="sm" onClick={() => setShowNewClaim(true)} className="gap-1">
            <Plus className="h-4 w-4" /> New Claim
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4 text-center">
          <Clock className="h-5 w-5 mx-auto text-amber-500 mb-1" />
          <p className="text-2xl font-bold text-foreground">{open.length}</p>
          <p className="text-xs text-muted-foreground">Open Claims</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4 text-center">
          <CheckCircle2 className="h-5 w-5 mx-auto text-emerald-500 mb-1" />
          <p className="text-2xl font-bold text-foreground">{settled.length}</p>
          <p className="text-xs text-muted-foreground">Settled</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4 text-center">
          <FileText className="h-5 w-5 mx-auto text-destructive mb-1" />
          <p className="text-2xl font-bold text-foreground">{disputed.length}</p>
          <p className="text-xs text-muted-foreground">Rejected/Disputed</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4 text-center">
          <Banknote className="h-5 w-5 mx-auto text-amber-500 mb-1" />
          <p className="text-2xl font-bold text-foreground">K{(receivable / 1000).toFixed(1)}k</p>
          <p className="text-xs text-muted-foreground">Receivable</p>
        </CardContent></Card>
      </div>

      {loading ? (
        <ListSkeleton count={4} variant="row" />
      ) : error ? (
        <EmptyState icon={FileText} title="Could not load claims" description={error} actionLabel="Retry" onAction={refresh} />
      ) : claims.length === 0 ? (
        <EmptyState icon={FileText} title="No insurance claims" description="Claims raised from billing appear here for submission and settlement." />
      ) : (
        <Tabs defaultValue="open">
          <TabsList>
            <TabsTrigger value="open" className="text-xs">Open</TabsTrigger>
            <TabsTrigger value="settled" className="text-xs">Settled</TabsTrigger>
            <TabsTrigger value="disputed" className="text-xs">Disputed</TabsTrigger>
          </TabsList>
          <TabsContent value="open" className="space-y-3 pt-3">
            {open.length === 0 ? <EmptyState icon={FileText} title="No open claims" /> : open.map(c => <ClaimCard key={c.id} c={c} />)}
          </TabsContent>
          <TabsContent value="settled" className="space-y-3 pt-3">
            {settled.length === 0 ? <EmptyState icon={FileText} title="No settled claims" /> : settled.map(c => <ClaimCard key={c.id} c={c} />)}
          </TabsContent>
          <TabsContent value="disputed" className="space-y-3 pt-3">
            {disputed.length === 0 ? <EmptyState icon={FileText} title="No disputed claims" /> : disputed.map(c => <ClaimCard key={c.id} c={c} />)}
          </TabsContent>
        </Tabs>
      )}

      {/* Raise-from-invoice picker (billing handoff) */}
      <Dialog open={showInvoicePicker} onOpenChange={setShowInvoicePicker}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>Raise Claim from Unpaid Invoice</DialogTitle></DialogHeader>
          <div className="py-2 max-h-[50vh] overflow-y-auto space-y-2">
            {loadingInvoices ? (
              <ListSkeleton count={3} variant="row" />
            ) : unpaidInvoices.length === 0 ? (
              <EmptyState icon={FileText} title="No unpaid invoices" description="All billing is settled — nothing to claim right now." />
            ) : (
              unpaidInvoices.map((inv: any) => (
                <button
                  key={inv.id}
                  onClick={() => raiseFromInvoice(inv)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">
                      {[inv.patient?.first_name, inv.patient?.last_name].filter(Boolean).join(' ') || 'Patient'}
                    </span>
                    <Badge variant="secondary" className="text-xs font-mono">{inv.invoice_number}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Balance K{Number(inv.balance ?? inv.total_amount ?? 0).toLocaleString()} • {inv.payment_status}
                  </p>
                </button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Adjudication dialog — record what the insurer actually settled */}
      <Dialog open={!!adjudicating} onOpenChange={(v) => { if (!v) setAdjudicating(null); }}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {adjudicateStatus === 'paid' ? 'Mark Claim Paid' : 'Approve Claim'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-xs text-muted-foreground">
              {adjudicating?.patient_name} · {adjudicating?.insurance_provider} ·
              claimed K{Number(adjudicating?.claim_amount || 0).toLocaleString()}
              {(adjudicating?.hospital_billing_id || adjudicating?.invoice_id) ? ' · linked invoice will be settled automatically' : ''}
            </p>
            <div>
              <Label htmlFor="adjudicated-amount">Approved / Paid Amount (K) *</Label>
              <Input
                id="adjudicated-amount"
                type="number"
                min={0}
                inputMode="decimal"
                value={approvedAmount}
                onChange={(e) => setApprovedAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjudicating(null)}>Cancel</Button>
            <Button onClick={confirmAdjudicate}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Insurance Claim Dialog */}
      <Dialog open={showNewClaim} onOpenChange={(v) => { setShowNewClaim(v); if (v) setSubmitError(null); }}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader><DialogTitle>New Insurance Claim</DialogTitle></DialogHeader>
          {linkedInvoiceId && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-xs">
              <span className="font-medium text-primary">Linked to hospital invoice — settlement will apply automatically</span>
              <button
                type="button"
                className="font-bold text-muted-foreground hover:text-foreground"
                onClick={() => { setLinkedInvoiceId(null); }}
              >
                Unlink
              </button>
            </div>
          )}
          <form onSubmit={handleNewClaim} className="space-y-3 py-2">
            {submitError && (
              <div role="alert" className="rounded-lg border border-error-500/30 bg-error-500/10 px-3 py-2 text-sm font-medium text-error-700 dark:text-error-300">
                {submitError}
              </div>
            )}
            <InstitutionPatientPicker
              institutionId={hospital?.id}
              value={selectedPatient}
              onChange={handlePatientPick}
              label="Patient *"
            />
            {selectedPatient && !linkedInvoiceId && patientOpenBills.length > 0 && (
              <div>
                <Label>Link to an open bill (optional)</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value=""
                  onChange={(e) => { if (e.target.value) { const inv = patientOpenBills.find((b: any) => b.id === e.target.value); if (inv) raiseFromInvoice(inv); } }}
                >
                  <option value="">No linked bill</option>
                  {patientOpenBills.map((b: any) => (
                    <option key={b.id} value={b.id}>{b.invoice_number} — balance K{Number(b.balance ?? b.total_amount ?? 0).toLocaleString()}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Patient Name</Label><Input value={claimForm.patient_name} readOnly placeholder="Picked patient" /></div>
              <div>
                <EntitySelect
                  entityName="insurer"
                  label="Insurance Provider *"
                  placeholder="Search insurers — e.g. NHIMA"
                  value={claimForm.insurance_provider ? { id: claimForm.insurance_provider, label: claimForm.insurance_provider } : null}
                  onChange={(opt) => setClaimForm({ ...claimForm, insurance_provider: opt?.label ?? '' })}
                  search={searchInsurers}
                  allowFreeText
                  renderCreateDialog={isPlatformAdmin ? (ctx) => (
                    <InsurerQuickCreateDialog
                      open={ctx.open}
                      onOpenChange={ctx.onOpenChange}
                      initialName={ctx.initialTerm}
                      onCreated={(ins) => ctx.onCreated({ id: ins.id, label: ins.name, sublabel: ins.code || undefined })}
                    />
                  ) : undefined}
                  createUnavailableNote={!isPlatformAdmin
                    ? "Only a platform admin can add a new insurer to the directory — you can still type the insurer's name here."
                    : undefined}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Policy Number</Label><Input value={claimForm.policy_number} onChange={e => setClaimForm({...claimForm, policy_number: e.target.value})} placeholder="Policy/Member No." /></div>
              <div><Label>Pre-Auth Number</Label><Input value={claimForm.pre_auth_number} onChange={e => setClaimForm({...claimForm, pre_auth_number: e.target.value})} placeholder="If applicable" /></div>
            </div>
            <div>
              <Label>Claim Amount (K) *</Label>
              <Input type="number" value={claimForm.claim_amount} onChange={e => setClaimForm({...claimForm, claim_amount: e.target.value})} placeholder="0.00" required />
            </div>
            <div>
              <Label>Diagnosis / ICD Code</Label>
              <Input value={claimForm.diagnosis} onChange={e => setClaimForm({...claimForm, diagnosis: e.target.value})} placeholder="e.g. J18.9 - Pneumonia" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Admission Date</Label><Input type="date" value={claimForm.admission_date} onChange={e => setClaimForm({...claimForm, admission_date: e.target.value})} /></div>
              <div><Label>Discharge Date</Label><Input type="date" value={claimForm.discharge_date} onChange={e => setClaimForm({...claimForm, discharge_date: e.target.value})} /></div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowNewClaim(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}Create Claim</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
