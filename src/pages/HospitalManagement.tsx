// @ts-nocheck -- pre-existing loose Supabase typings; tracked for cleanup
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Building2, Activity, ShieldCheck, RefreshCw } from "lucide-react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { InstitutionPageHeader } from "@/components/institution/InstitutionPageHeader";
import { HMSDashboard } from "@/components/hospital/HMSDashboard";
import { OPDManagement } from "@/components/hospital/OPDManagement";
import { IPDManagement } from "@/components/hospital/IPDManagement";
import { BedWardManagement } from "@/components/hospital/BedWardManagement";
import { DepartmentManagement } from "@/components/hospital/DepartmentManagement";
import { OTManagement } from "@/components/hospital/OTManagement";
import { ICU } from "@/components/hospital/ICU";
import { AmbulanceStaffWorkflow } from "@/components/workflows/AmbulanceStaffWorkflow";
import { StaffRoster } from "@/components/hospital/StaffRoster";
import { HospitalBilling } from "@/components/hospital/HospitalBilling";
import { CorporateAccountsPanel } from "@/components/billing/CorporateAccountsPanel";
import { EMRCaseSheets } from "@/components/hospital/EMRCaseSheets";
import { HospitalPharmacy } from "@/components/hospital/HospitalPharmacy";
import { HospitalLab } from "@/components/hospital/HospitalLab";
import { RadiologyImaging } from "@/components/hospital/RadiologyImaging";
import { DischargeSummary } from "@/components/hospital/DischargeSummary";
import { InsuranceTPA } from "@/components/hospital/InsuranceTPA";
import { DayCareManagement } from "@/components/hospital/DayCareManagement";
import { EmergencyTriage } from "@/components/hospital/EmergencyTriage";
import { MISReports } from "@/components/hospital/MISReports";
import { ReportCenter } from "@/components/reports/ReportCenter";
import { PatientQueue } from "@/components/hospital/PatientQueue";
import { ReferralManagement } from "@/components/hospital/ReferralManagement";
import { BloodBank } from "@/components/hospital/BloodBank";
import { CampManagement } from "@/components/hospital/CampManagement";
import { IndentManagement } from "@/components/hospital/IndentManagement";
import { ARTModule } from "@/components/hospital/ARTModule";
import { EmailCampaigns } from "@/components/hospital/EmailCampaigns";
import { DietManagement } from "@/components/hospital/DietManagement";
import { InfectionManagement } from "@/components/clinical/InfectionManagement";
import { NotificationCenter } from "@/components/hospital/NotificationCenter";
import { PatientFeedback } from "@/components/hospital/PatientFeedback";
import { SecurityManagement } from "@/components/hospital/SecurityManagement";
import { TariffAndPriceManager } from "@/components/pricing/TariffAndPriceManager";
import { ClinicalProcedurePricing } from "@/components/pricing/ClinicalProcedurePricing";

import { useInstitutionContext } from "@/hooks/useInstitutionContext";
import { getFacilityProfile, type HmsModule } from "@/config/facilityProfiles";
import { ModuleRelevanceNotice } from "@/components/hospital/ModuleRelevanceNotice";
import { FacilityJourneyCard } from "@/components/hospital/FacilityJourneyCard";

const MODULE_TABS: { val: HmsModule; label: string }[] = [
  { val: "dashboard", label: "Dashboard" },
  { val: "notifications", label: "Alerts" },
  { val: "emr", label: "EMR" },
  { val: "opd", label: "OPD Queue" },
  { val: "ipd", label: "IPD / ADT" },
  { val: "emergency", label: "A&E Triage" },
  { val: "ot", label: "OT Surgery" },
  { val: "icu", label: "ICU" },
  { val: "ambulance", label: "Ambulance" },
  { val: "lab", label: "Lab LIMS" },
  { val: "radiology", label: "Radiology" },
  { val: "pharmacy", label: "Dispensary POS" },
  { val: "bloodbank", label: "Blood Bank" },
  { val: "camps", label: "Health Camps" },
  { val: "indents", label: "Indents" },
  { val: "beds", label: "Bed Wards" },
  { val: "departments", label: "Departments" },
  { val: "billing", label: "Billing" },
  { val: "tariffs", label: "Tariff Rates" },
  { val: "procedure-prices", label: "Procedure Prices" },
  { val: "referrals", label: "Referrals" },
  { val: "insurance", label: "Insurance TPA" },
  { val: "discharge", label: "Discharge" },
  { val: "staff", label: "Staff Roster" },
  { val: "mis", label: "MIS Reports" },
  { val: "art", label: "Fertility" },
  { val: "campaigns", label: "Campaigns" },
];

export const HospitalManagement = () => {

  const { user } = useAuth();
  const navigate = useNavigate();
  const { institution: hospital, institutionId: hospitalId, loading: loadingHospital } = useInstitutionContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "dashboard";
  const setActiveTab = (t: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", t);
    setSearchParams(next, { replace: true });
  };

  const { data: departments = [], refetch: refetchDepts } = useQuery({
    queryKey: ["hospital-departments", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_departments" as any)
        .select("*")
        .eq("hospital_id", hospital?.id)
        .order("name");
      return (data as any[]) || [];
    },
    enabled: !!hospital,
  });

  const { data: beds = [], refetch: refetchBeds } = useQuery({
    queryKey: ["hospital-beds", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_beds" as any)
        .select("*, department:hospital_departments(name)")
        .eq("hospital_id", hospital?.id);
      return (data as any[]) || [];
    },
    enabled: !!hospital,
  });

  const { data: admissions = [], refetch: refetchAdmissions } = useQuery({
    queryKey: ["hospital-admissions", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_admissions" as any)
        .select("*, patient:profiles!patient_id(first_name, last_name), department:hospital_departments(name)")
        .eq("hospital_id", hospital?.id)
        .eq("status", "admitted")
        .order("admission_date", { ascending: false });
      return (data as any[]) || [];
    },
    enabled: !!hospital,
  });

  const { data: dischargedAdmissions = [], refetch: refetchDischarged } = useQuery({
    queryKey: ["hospital-discharged", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_admissions" as any)
        .select("*, patient:profiles!patient_id(first_name, last_name), department:hospital_departments(name)")
        .eq("hospital_id", hospital?.id)
        .eq("status", "discharged")
        .order("discharge_date", { ascending: false })
        .limit(200);
      return (data as any[]) || [];
    },
    enabled: !!hospital,
  });

  const { data: invoices = [], refetch: refetchInvoices } = useQuery({
    queryKey: ["hospital-billing", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_billing" as any)
        .select("*, patient:profiles!patient_id(first_name, last_name)")
        .eq("hospital_id", hospital?.id)
        .order("created_at", { ascending: false });
      return (data as any[]) || [];
    },
    enabled: !!hospital,
  });

  const refreshAll = () => {
    refetchDepts();
    refetchBeds();
    refetchAdmissions();
    refetchDischarged();
    refetchInvoices();
  };

  // Live bed board: admissions, discharges, transfers and bed flips from
  // any terminal refresh this screen instantly — no polling, no stale beds.
  useEffect(() => {
    if (!hospital?.id) return;
    const channel = supabase
      .channel(`hms-live-${hospital.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospital_admissions', filter: `hospital_id=eq.${hospital.id}` },
        () => { refetchAdmissions(); refetchDischarged(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospital_beds', filter: `hospital_id=eq.${hospital.id}` },
        () => refetchBeds()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospital_departments', filter: `hospital_id=eq.${hospital.id}` },
        () => refetchDepts()
      )
      // Concurrency (group 6, 2026-11-16): the consolidated bill lives in
      // hospital_billing — without this, a charge appended from another
      // terminal left this list stale until a manual refresh, while
      // admissions/beds/departments already updated live.
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hospital_billing', filter: `hospital_id=eq.${hospital.id}` },
        () => refetchInvoices()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hospital?.id]);

  // Facility profile drives which modules matter for this kind of facility.
  const facilityProfile = getFacilityProfile(hospital?.type);
  const mod = (key: HmsModule, node: React.ReactNode) => (
    <ModuleRelevanceNotice
      facilityType={hospital?.type}
      facilityId={hospital?.id}
      module={key}
      moduleLabel={MODULE_TABS.find((t) => t.val === key)?.label ?? key}
      relevance={facilityProfile.modules[key]}
    >
      {node}
    </ModuleRelevanceNotice>
  );


  if (loadingHospital) {
    return <LoadingScreen message="Loading your hospital board…" />;
  }

  // No institution resolved for this account: the render below dereferences
  // hospital.name / hospital.id / hospital.type unconditionally, so without
  // this guard the page white-screens with a TypeError. Mirror
  // InstitutionDashboard's graceful "Setting Up Your Dashboard" state.
  if (!hospital) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="max-w-md w-full vf-card text-center space-y-4">
          <Building2 className="h-12 w-12 mx-auto text-primary-500" />
          <h2 className="text-xl font-medium text-foreground">Setting Up Your Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            We couldn't load an institution workspace for this account. If you just
            registered a facility, refresh in a moment. If you're joining as staff,
            ask your institution administrator to send you a staff invitation.
          </p>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Button onClick={() => window.location.reload()}>
              Refresh
            </Button>
            <Button variant="outline" onClick={() => navigate("/institution-dashboard")}>
              Go to institution dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Sticky Header */}
      <InstitutionPageHeader
        icon={<Building2 className="h-5 w-5" />}
        title={hospital.name}
        badges={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pill text-pill-foreground">
            Live HMS Board
          </span>
        }
        subtitle={
          <>
            {facilityProfile.label}
            {hospital.city ? ` • ${hospital.city}` : ""}
          </>
        }
        subtitleClassName="text-[13px] text-muted-foreground"
        actions={
          <button
            onClick={refreshAll}
            className="px-3 py-1.5 rounded-full bg-pill hover:bg-pill text-pill-foreground font-semibold text-xs flex items-center gap-1.5 transition-colors self-start md:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync Board Data</span>
          </button>
        }
      />

      {/* Main Tabs Navigation & Body */}
      <div className="px-4 sm:px-6 pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          {/* Wrapped rounded-rectangle tab track (never a full pill — a
              wrapped rounded-full track renders as an oversized disc and
              clips the edge tabs on phones; CEO report 2026-12-03). */}
          <div>
            <TabsList className="flex w-full flex-wrap h-auto justify-start rounded-[24px]">
              {MODULE_TABS.map((t) => {
                const relevance = facilityProfile.modules[t.val];
                return (
                  <TabsTrigger
                    key={t.val}
                    value={t.val}
                    title={
                      relevance === "atypical"
                        ? `Not usually used by a ${facilityProfile.label.toLowerCase()} — you can still open it`
                        : undefined
                    }
                    className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all hover:text-primary-500 ${
                      relevance === "atypical" ? "opacity-45 hover:opacity-80" : ""
                    }`}
                  >
                    {t.label}
                  </TabsTrigger>
                );
              })}

            </TabsList>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <TabsContent value="dashboard" className="space-y-6">
              {departments.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center space-y-3">
                    <Building2 className="h-10 w-10 mx-auto text-primary-500" />
                    <p className="text-sm font-semibold">No departments set up yet</p>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      Departments organize your wards, beds, and staff. Add your first department to populate the live HMS board.
                    </p>
                    <button
                      onClick={() => setActiveTab("departments")}
                      className="px-5 py-2.5 min-h-[44px] rounded-full bg-gold hover:bg-gold-deep text-gold-ink text-xs font-semibold transition-colors"
                    >
                      Set up departments
                    </button>
                  </CardContent>
                </Card>
              )}
              <HMSDashboard hospital={hospital} departments={departments} beds={beds} admissions={admissions} invoices={invoices} />
              <FacilityJourneyCard facilityType={hospital.type} />
            </TabsContent>

            <TabsContent value="notifications"><NotificationCenter hospitalId={hospital.id} /></TabsContent>
            <TabsContent value="emr">{mod("emr", <EMRCaseSheets hospital={hospital} departments={departments} />)}</TabsContent>
            <TabsContent value="opd">{mod("opd", <OPDManagement hospital={hospital} departments={departments} />)}</TabsContent>
            <TabsContent value="ipd">{mod("ipd", <IPDManagement hospital={hospital} departments={departments} beds={beds} admissions={admissions} discharged={dischargedAdmissions} onRefresh={refreshAll} />)}</TabsContent>
            <TabsContent value="emergency">{mod("emergency", <EmergencyTriage hospital={hospital} />)}</TabsContent>
            <TabsContent value="ot">{mod("ot", <OTManagement hospital={hospital} />)}</TabsContent>
            <TabsContent value="icu">{mod("icu", <ICU hospital={hospital} />)}</TabsContent>
            <TabsContent value="ambulance">{mod("ambulance", <AmbulanceStaffWorkflow />)}</TabsContent>
            <TabsContent value="lab">{mod("lab", <HospitalLab hospital={hospital} />)}</TabsContent>
            <TabsContent value="radiology">{mod("radiology", <RadiologyImaging hospital={hospital} />)}</TabsContent>
            <TabsContent value="pharmacy">{mod("pharmacy", <HospitalPharmacy hospital={hospital} />)}</TabsContent>
            <TabsContent value="bloodbank">{mod("bloodbank", <BloodBank hospital={hospital} />)}</TabsContent>
            <TabsContent value="camps">{mod("camps", <CampManagement hospital={hospital} />)}</TabsContent>
            <TabsContent value="indents">{mod("indents", <IndentManagement hospital={hospital} departments={departments} />)}</TabsContent>
            <TabsContent value="beds">{mod("beds", <BedWardManagement hospital={hospital} departments={departments} beds={beds} onRefresh={refreshAll} />)}</TabsContent>
            <TabsContent value="departments">
              <DepartmentManagement hospital={hospital} departments={departments} onRefresh={refreshAll} />
            </TabsContent>
            {/* Corporate (employer) credit accounts also live on this
                Billing surface: billing_staff land on /staff-dashboard,
                whose quick actions all route here — the BillingStaffWorkflow
                console that also carries the panel is only rendered on
                /home, which redirects non-patient roles away, so this is
                the mount billing staff can actually reach. Same panel
                component, no duplicated state. */}
            <TabsContent value="billing">{mod("billing", (
              <div className="space-y-6">
                <HospitalBilling hospital={hospital} admissions={admissions} invoices={invoices} onRefresh={refreshAll} />
                <CorporateAccountsPanel />
              </div>
            ))}</TabsContent>
            <TabsContent value="tariffs">{mod("tariffs", <TariffAndPriceManager />)}</TabsContent>
            <TabsContent value="procedure-prices">{mod("procedure-prices", hospitalId ? <ClinicalProcedurePricing institutionId={hospitalId} /> : null)}</TabsContent>
            <TabsContent value="referrals">{mod("referrals", <ReferralManagement />)}</TabsContent>
            <TabsContent value="insurance">{mod("insurance", <InsuranceTPA hospital={hospital} />)}</TabsContent>
            <TabsContent value="discharge">{mod("discharge", <DischargeSummary hospital={hospital} admissions={admissions} />)}</TabsContent>
            <TabsContent value="staff">{mod("staff", <StaffRoster hospital={hospital} departments={departments} />)}</TabsContent>
            <TabsContent value="mis">{mod("mis", <ReportCenter hospital={hospital} />)}</TabsContent>
            <TabsContent value="art">{mod("art", <ARTModule hospital={hospital} />)}</TabsContent>
            <TabsContent value="campaigns">{mod("campaigns", <EmailCampaigns hospital={hospital} />)}</TabsContent>

          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default HospitalManagement;
