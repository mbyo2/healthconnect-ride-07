import { Helmet } from 'react-helmet-async';
import { SITE_URL } from '@/lib/seo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, Sparkles, Building2, User, Stethoscope, Loader2, Crown, Shield, Heart, DollarSign, UserPlus, Clock, Pill } from 'lucide-react';
import { useSubscriptionPlans, useSubscribeToPlan, useUserSubscription, SubscriptionPlan } from '@/hooks/useSubscription';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLencoPayment, LENCO_OPERATORS, type LencoOperator } from '@/hooks/useLencoPayment';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const formatKwacha = (amount: number) => {
  if (amount === 0) return 'Free';
  return `K${amount.toLocaleString()}`;
};

/* ─── Lenco Mobile-Money subscribe dialog (shared by plan sections) ─── */
interface LencoSubscribeDialogProps {
  open: boolean;
  onClose: () => void;
  planName: string;
  amountZmw: number;
  referenceId: string | null;
  onActivated: () => void;
}

function LencoSubscribeDialog({ open, onClose, planName, amountZmw, referenceId, onActivated }: LencoSubscribeDialogProps) {
  const { createCollection, verifyPayment, verifying } = useLencoPayment();
  const [phone, setPhone] = useState('');
  const [operator, setOperator] = useState<LencoOperator>('mtn');
  const [reference, setReference] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open) { setReference(null); setMessage(''); setPhone(''); }
  }, [open]);

  const finishPaid = async () => {
    if (referenceId) {
      try {
        // Activation is applied server-side when the payment settles
        // (settle.ts) — the browser only re-reads the outcome. Forcing
        // the status from here is neither needed nor permitted any more
        // (payments audit 2026-11-24: users must not self-activate).
        const { data: sub } = await supabase
          .from('user_subscriptions')
          .select('id, status')
          .eq('id', referenceId)
          .maybeSingle() as any;
        if (sub?.status === 'active') {
          toast.success('Subscription activated — welcome aboard!');
        } else {
          toast.success('Payment received — your subscription is being activated.');
        }
      } catch (e) {
        console.error('Subscription status check failed (non-fatal):', e);
        toast.success('Payment received — your subscription is being activated.');
      }
    }
    setReference(null);
    onClose();
    onActivated();
  };

  const sendPrompt = async () => {
    if (!referenceId) return;
    if (phone.replace(/\D/g, '').length < 9) {
      toast.error('Enter the mobile-money phone number that will approve this payment');
      return;
    }
    setSending(true);
    try {
      const res = await createCollection({
        amount: Math.round(amountZmw * 100) / 100,
        currency: 'ZMW',
        reference_type: 'subscription',
        reference_id: referenceId,
        description: `HMS subscription — ${planName}`,
        phone,
        operator,
        country: 'zm',
      });
      if (res?.reference) {
        if (res.status === 'paid') {
          // Instant gateway success still needs server-side settlement
          // (platform revenue + activation) before we call it done.
          const v = await verifyPayment(res.reference);
          if (v?.status === 'paid') {
            await finishPaid();
            return;
          }
        }
        setReference(res.reference);
        setMessage(res.message || 'Approve the payment on your phone, then tap "I\'ve approved".');
      }
    } finally {
      setSending(false);
    }
  };

  const checkStatus = async () => {
    if (!reference) return;
    const r = await verifyPayment(reference);
    if (!r) return;
    if (r.status === 'paid') {
      await finishPaid();
    } else if (r.status === 'failed' || r.status === 'cancelled') {
      toast.error('This payment did not complete. You can try again.');
      setReference(null);
    } else {
      toast.info(r.message || 'Still waiting — approve the prompt on your phone, then check again.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pay with Mobile Money</DialogTitle>
          <DialogDescription>
            {planName} — {formatKwacha(amountZmw)} via MTN, Airtel or Zamtel
          </DialogDescription>
        </DialogHeader>
        {!reference ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="lenco-op">Operator</Label>
                <select
                  id="lenco-op"
                  className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as LencoOperator)}
                >
                  {LENCO_OPERATORS.map((op) => (
                    <option key={op.value} value={op.value}>
                      {op.label} ({op.hint})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lenco-phone">MoMo phone number</Label>
                <Input
                  id="lenco-phone"
                  type="tel"
                  placeholder="0971234567"
                  className="h-11"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button className="w-full" disabled={sending} onClick={sendPrompt}>
                {sending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending prompt…</>
                ) : (
                  <>Send payment prompt</>
                )}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
              <p className="text-sm font-semibold">Check your phone</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{message}</p>
            </div>
            <DialogFooter className="flex gap-2">
              <Button className="flex-1" disabled={verifying} onClick={checkStatus}>
                {verifying ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Checking…</>
                ) : (
                  "I've approved — check status"
                )}
              </Button>
              <Button variant="outline" onClick={() => setReference(null)}>Cancel</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ─── Patient CTA ─── */
const PatientCTA = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <Button size="lg" onClick={() => !user ? navigate('/auth?tab=signup&path=patient') : navigate('/home')}>
      {user ? 'Go to Dashboard' : 'Sign Up Free'}
    </Button>
  );
};

/* ─── Patient Section ─── */
const PatientFreeSection = () => (
  <div className="max-w-3xl mx-auto space-y-6">
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="text-center pb-4">
        <div className="flex justify-center mb-3">
          <div className="p-3 rounded-full bg-primary/10">
            <Heart className="h-8 w-8 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl">Free to Use — Pay Only for Care</CardTitle>
        <CardDescription className="text-base max-w-xl mx-auto">
          Browsing, searching, and managing your health on Doc' O Clock is <strong>always free</strong>. 
          You only pay when you book a consultation or appointment — and that's the doctor's fee, not ours.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-sm mb-2 text-primary">Always Free</h4>
            <ul className="space-y-1.5">
              {[
                'Search & browse doctors',
                'AI symptom checker',
                'Health records access',
                'Medication reminders',
                'Emergency services directory',
                'Family member management',
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-2 text-foreground">When You Book</h4>
            <ul className="space-y-1.5">
              {[
                'Consultation fees (set by provider)',
                'Video consultation fees',
                'Prescription medication costs',
                'Lab test fees (if ordered)',
                'Delivery fees for pharmacy orders',
              ].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-center gap-3 pt-2">
        <Badge variant="secondary" className="text-sm px-4 py-1.5 gap-1">
          <Shield className="h-3.5 w-3.5" /> Zero platform fees for patients. Ever.
        </Badge>
        <PatientCTA />
      </CardFooter>
    </Card>
  </div>
);

/* ─── Provider Pay-Per-Booking Section ─── */
const ProviderPayPerBookingSection = () => {
  const { data: specialtyFees } = useQuery({
    queryKey: ['specialty-booking-fees'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('specialty_booking_fees')
        .select('*')
        .eq('is_active', true)
        .eq('location_tier', 'standard')
        .order('specialty');
      if (error) throw error;
      return data as { specialty: string; booking_fee: number }[];
    },
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-full bg-primary/10">
              <UserPlus className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Pay Only for New Patients</CardTitle>
          <CardDescription className="text-base max-w-xl mx-auto">
            List your practice for free. You're only charged when a <strong>new patient</strong> books through Doc' O Clock.
            Returning patients are always free. No monthly fees. No contracts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-background border">
              <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">K0 to List</p>
              <p className="text-xs text-muted-foreground">Free profile & visibility</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <UserPlus className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">K30–K120 per Booking</p>
              <p className="text-xs text-muted-foreground">Only new patients, varies by specialty</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">Cancel Anytime</p>
              <p className="text-xs text-muted-foreground">No lock-in, no contracts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-lg">What's Included — Free</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {['Professional profile & listing', 'Appointment management', 'Patient messaging & chat',
                'Automated reminders (SMS/Email)', 'Video consultations', 'Prescription management',
                'Analytics dashboard', 'No-show tracking & alerts'].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0" /><span>{f}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-lg">How It Works</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { step: '1', title: 'Create your free profile', desc: 'List your practice, specialties, and availability' },
              { step: '2', title: 'New patients find you', desc: 'Patients search and book appointments through Doc\' O Clock' },
              { step: '3', title: 'You get charged per new booking', desc: 'A one-time fee based on your specialty — only for first-time patients' },
              { step: '4', title: 'Returning patients = free', desc: 'Once a patient is yours, all future bookings cost you nothing' },
            ].map((item) => (
              <div key={item.step} className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">{item.step}</span>
                </div>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {specialtyFees && specialtyFees.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Booking Fees by Specialty</CardTitle>
            <CardDescription>One-time fee per new patient booking. Varies by specialty and demand.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Specialty</TableHead>
                  <TableHead className="text-right">Fee per New Patient</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {specialtyFees.map((fee) => (
                  <TableRow key={fee.specialty}>
                    <TableCell className="font-medium">{fee.specialty}</TableCell>
                    <TableCell className="text-right">K{fee.booking_fee}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="text-xs text-muted-foreground mt-3">
              * Fees may vary by location. Premium areas may have higher rates.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="text-center">
        <Button size="lg" onClick={() => !user ? navigate('/auth?tab=signup&path=provider') : navigate('/provider-dashboard')}>
          {user ? 'Go to Dashboard' : 'Get Started Free'}
        </Button>
        <p className="text-xs text-muted-foreground mt-2">No credit card required · Start getting patients today</p>
      </div>
    </div>
  );
};

/* ─── Pharmacy Section ─── */
const PharmacySection = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-full bg-primary/10">
              <Pill className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">Marketplace Listing + Commission</CardTitle>
          <CardDescription className="text-base max-w-xl mx-auto">
            Get listed on Doc' O Clock, receive prescription orders, and manage deliveries. 
            Small listing fee + 2.5% commission on each sale.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-background border">
              <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">K1,100/mo</p>
              <p className="text-xs text-muted-foreground">Marketplace listing fee</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <Pill className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">2.5% Commission</p>
              <p className="text-xs text-muted-foreground">Per order processed</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">K13,200/yr</p>
              <p className="text-xs text-muted-foreground">Annual billing (12 × K1,100)</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3">What's Included</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Marketplace visibility & search',
                'Online order receiving',
                'Prescription fulfillment workflow',
                'Delivery zone management',
                'Inventory sync & alerts',
                '2.5% commission on sales',
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0" /><span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-center">
          <Button onClick={() => !user ? navigate('/auth?tab=signup&path=business') : navigate('/pharmacy-portal')}>
            {user ? 'Go to Pharmacy Dashboard' : 'Get Started'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

/* ─── Institution (Hospital) Section — free listing + monthly HMS fee ─── */
const InstitutionPlanCard = ({ plan, onSubscribe, subscribing }: {
  plan: SubscriptionPlan;
  onSubscribe: (planId: string, cycle: 'monthly' | 'annual') => void;
  subscribing: boolean;
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');
  const monthly = Number(plan.price_monthly) || 0;
  const annual = Number(plan.price_annual) || 0;

  return (
    <Card className={`relative flex flex-col ${plan.highlight ? 'border-primary shadow-lg shadow-primary/10 lg:scale-[1.02]' : 'border-border'}`}>
      {plan.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground gap-1"><Sparkles className="h-3 w-3" /> Most Popular</Badge>
        </div>
      )}
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <CardDescription className="text-sm">{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div className="text-center">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-heronum tabular-nums">{formatKwacha(monthly)}</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          {annual > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              or {formatKwacha(annual)}/year
              {monthly * 12 - annual > 0 && <> — save {formatKwacha(monthly * 12 - annual)}</>}
            </p>
          )}
          <Badge variant="secondary" className="mt-2 text-xs gap-1">
            <Check className="h-3 w-3" /> K0 to list your facility
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {plan.max_beds ? <Badge variant="outline" className="text-xs">{plan.max_beds} beds</Badge> : <Badge variant="outline" className="text-xs">Unlimited beds</Badge>}
          {plan.max_users ? <Badge variant="outline" className="text-xs">{plan.max_users} staff</Badge> : <Badge variant="outline" className="text-xs">Unlimited staff</Badge>}
        </div>
        <ul className="space-y-2">
          {(plan.features || []).map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" /><span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <div className="grid grid-cols-2 gap-2 w-full">
          <Button variant={cycle === 'monthly' ? 'default' : 'outline'} size="sm" onClick={() => setCycle('monthly')}>
            Monthly{monthly > 0 ? ` · K${monthly.toLocaleString()}` : ' · Free'}
          </Button>
          <Button variant={cycle === 'annual' ? 'default' : 'outline'} size="sm" onClick={() => setCycle('annual')}>
            Annual{annual > 0 ? ` · K${annual.toLocaleString()}` : ' · Free'}
          </Button>
        </div>
        <Button className="w-full" variant={plan.highlight ? 'default' : 'outline'}
          disabled={subscribing}
          onClick={() => !user ? navigate('/auth?tab=signup&path=business') : onSubscribe(plan.id, cycle)}>
          {!user ? 'Get Started' : subscribing ? 'Processing…' : (monthly > 0 || annual > 0) ? 'Subscribe & Pay' : 'Choose Plan'}
        </Button>
      </CardFooter>
    </Card>
  );
};

const InstitutionSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: plans, isLoading } = useSubscriptionPlans('institution');
  const subscribeMutation = useSubscribeToPlan();
  const [subscribingId, setSubscribingId] = useState<string | null>(null);
  const [lencoSub, setLencoSub] = useState<{ referenceId: string; planName: string; amountZmw: number } | null>(null);

  const handleInstitutionSubscribe = async (planId: string, cycle: 'monthly' | 'annual') => {
    if (!user) { navigate('/auth'); return; }
    setSubscribingId(planId);
    try {
      const result: any = await subscribeMutation.mutateAsync({ planId, billingCycle: cycle });
      if (result?.needsPayment) {
        // Paid HMS plan — collect via Lenco mobile money (ZMW); activation on verify.
        setLencoSub({
          referenceId: result.id,
          planName: result.plan?.name || 'HMS plan',
          amountZmw: Number(result.payAmount) || 0,
        });
      } else {
        navigate('/institution-dashboard');
      }
    } finally {
      setSubscribingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <LencoSubscribeDialog
        open={!!lencoSub}
        onClose={() => setLencoSub(null)}
        planName={lencoSub?.planName || ''}
        amountZmw={lencoSub?.amountZmw || 0}
        referenceId={lencoSub?.referenceId || null}
        onActivated={() => navigate('/institution-dashboard')}
      />
      <Card className="max-w-4xl mx-auto border-primary/20 bg-primary/5">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-full bg-primary/10"><Building2 className="h-8 w-8 text-primary" /></div>
          </div>
          <CardTitle className="text-2xl">Free to List — Pay Monthly for the HMS</CardTitle>
          <CardDescription className="text-base max-w-xl mx-auto">
            Listing your hospital or clinic on Doc' O Clock costs <strong>K0</strong>. You only pay a monthly
            subscription for the Hospital Management System, billed monthly or annually.
            HMS-only facilities (not publicly listed) use the exact same plans — listing never affects your price.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-background border">
              <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">K0 to List</p>
              <p className="text-xs text-muted-foreground">Free profile & patient bookings</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <Building2 className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">Monthly HMS Fee</p>
              <p className="text-xs text-muted-foreground">Based on beds & staff</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-background border">
              <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="font-semibold text-sm">Annual Option</p>
              <p className="text-xs text-muted-foreground">One simple payment per year</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (plans || []).length === 0 ? (
        <Card className="max-w-2xl mx-auto">
          <CardContent className="py-10 text-center space-y-2">
            <Building2 className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="font-semibold">HMS plans are being configured</p>
            <p className="text-sm text-muted-foreground">
              Listing is always free. Our team will help you choose the right HMS plan — talk to us below.
            </p>
            <Button variant="outline" onClick={() => navigate('/contact')}>Contact Sales</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {(plans || []).map((plan) => (
            <InstitutionPlanCard
              key={plan.id}
              plan={plan}
              onSubscribe={handleInstitutionSubscribe}
              subscribing={subscribingId === plan.id}
            />
          ))}
          <Card className="flex flex-col">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-xl">Custom / Unlimited</CardTitle>
              <CardDescription className="text-sm">Tailored for large networks & government</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="text-center"><span className="text-3xl font-bold">Contact Us</span></div>
              <ul className="space-y-2">
                {['Unlimited beds & staff', 'Multi-facility management', 'Dedicated account manager',
                  'Custom integrations & API access', 'On-premise deployment option', 'SLA guarantees'].map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" /><span>{f}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant="outline" onClick={() => navigate('/contact')}>Contact Sales</Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
};

/* ─── Main Pricing Page ─── */
export const PricingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: plans } = useSubscriptionPlans();
  const { data: currentSub } = useUserSubscription();
  const subscribeMutation = useSubscribeToPlan();
  const [lencoSub, setLencoSub] = useState<{ referenceId: string; planName: string; amountZmw: number } | null>(null);
  void currentSub;
  void plans;

  const handleSubscribe = async (planId: string, cycle: 'monthly' | 'annual') => {
    if (!user) { navigate('/auth'); return; }
    try {
      const result: any = await subscribeMutation.mutateAsync({ planId, billingCycle: cycle });
      if (result?.needsPayment) {
        // Paid plan — collect via Lenco mobile money (ZMW); activation on verify.
        setLencoSub({
          referenceId: result.id,
          planName: result.plan?.name || 'plan',
          amountZmw: Number(result.payAmount) || 0,
        });
      } else {
        navigate('/dashboard');
      }
    } catch {
      // Error toast already shown by the mutation.
    }
  };

  return (
    <>
      <LencoSubscribeDialog
        open={!!lencoSub}
        onClose={() => setLencoSub(null)}
        planName={lencoSub?.planName || ''}
        amountZmw={lencoSub?.amountZmw || 0}
        referenceId={lencoSub?.referenceId || null}
        onActivated={() => navigate('/dashboard')}
      />
      <Helmet>
        <title>Pricing — Doc' O Clock Healthcare Platform</title>
        <meta name="description" content="Free for patients. Pay-per-booking for providers. Transparent pricing for pharmacies and hospitals." />
        <meta property="og:title" content="Pricing | Doc' O Clock" />
        <meta property="og:description" content="Simple, transparent healthcare pricing." />
        <link rel="canonical" href={`${SITE_URL}/pricing`} />
        <meta property="og:url" content={`${SITE_URL}/pricing`} />
      </Helmet>
    <div className="container mx-auto py-8 space-y-10">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Simple, Transparent Pricing</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Free to browse for patients. Pay-per-new-patient for providers. Listing + commission for pharmacies. Annual HMS for hospitals.
        </p>
      </div>

      <Tabs defaultValue="patient" className="space-y-6">
        <TabsList className="grid w-full max-w-lg mx-auto grid-cols-4 bg-muted/80 p-1 rounded-xl max-sm:flex max-sm:flex-wrap max-sm:h-auto max-sm:justify-start max-sm:rounded-[24px]">
          <TabsTrigger value="patient" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg transition-all"><User className="h-4 w-4" /> Patients</TabsTrigger>
          <TabsTrigger value="provider" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg transition-all"><Stethoscope className="h-4 w-4" /> Providers</TabsTrigger>
          <TabsTrigger value="pharmacy" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg transition-all"><Pill className="h-4 w-4" /> Pharmacies</TabsTrigger>
          <TabsTrigger value="institution" className="gap-1 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg transition-all"><Building2 className="h-4 w-4" /> Hospitals</TabsTrigger>
        </TabsList>

        <TabsContent value="patient"><PatientFreeSection /></TabsContent>
        <TabsContent value="provider"><ProviderPayPerBookingSection /></TabsContent>
        <TabsContent value="pharmacy"><PharmacySection /></TabsContent>

        <TabsContent value="institution"><InstitutionSection /></TabsContent>
      </Tabs>

      <div className="text-center text-sm text-muted-foreground space-y-1">
        <p>All plans include encrypted connections, data handling aligned with Zambia&apos;s Data Protection Act, and system monitoring.</p>
        <p>All prices in Zambian Kwacha (ZMW). Need a custom plan? <Button variant="link" className="p-0 h-auto text-sm">Contact our sales team</Button></p>
      </div>
    </div>
    </>
  );
};
