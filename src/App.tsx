import React, { Suspense, lazy, useMemo } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { MobileLayout } from '@/components/MobileLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingScreen } from '@/components/LoadingScreen';
import { OfflineBanner } from '@/components/shared/OfflineBanner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { UserRolesProvider, useUserRoles } from '@/context/UserRolesContext';
import { shouldGateToOnboarding } from '@/lib/onboardingGate';
import { SearchProvider } from '@/context/SearchContext';
import { AccessibilityProvider } from '@/context/AccessibilityContext';
import { RouteGuard } from '@/components/auth/RouteGuard';
import { TwoFactorGate } from '@/components/auth/TwoFactorGate';

import { reloadOnceForChunkError } from '@/lib/chunkRecovery';
import { useAndroidBackButton } from '@/hooks/use-android-back-button';
import { usePageTracking } from '@/hooks/use-analytics';
import { PageTitleManager } from '@/components/PageTitleManager';
import { RouteAnnouncer } from '@/components/RouteAnnouncer';
import { RouteSeo } from '@/components/RouteSeo';
import { ScrollToTop } from '@/components/ScrollToTop';

// Bounded retry wrapper for lazy imports to handle stale chunk errors without hanging indefinitely.
// Final failure of a chunk load almost always means this tab is running a
// stale build (open across a deploy, so its module map points at chunk files
// the current deployment no longer serves): reload once to pick up the
// current shell instead of throwing into the error boundary, whose retry
// could only re-run the same doomed import. Non-chunk errors rethrow as-is.
const lazyWithRetry = (importFn: () => Promise<any>) =>
  lazy(async () => {
    let retries = 2;
    let lastError: unknown;
    while (retries > 0) {
      try {
        return await importFn();
      } catch (err) {
        lastError = err;
        retries -= 1;
        if (retries > 0) {
          await new Promise((r) => setTimeout(r, 800));
        }
      }
    }
    console.error('Failed to load page component chunk after retries:', lastError);
    if (reloadOnceForChunkError(lastError)) {
      // The page is reloading onto the current build — stay in the
      // Suspense fallback rather than flashing the error boundary.
      return new Promise<any>(() => {});
    }
    throw lastError;
  });

// EAGERLY import the Landing page — it's the primary entry point for all visitors
import LandingPage from '@/pages/Landing';
const Landing = () => <LandingPage />;

// Lazy load all other page components with retry for chunk errors
const Home = lazyWithRetry(() => import('@/pages/Home'));
const Appointments = lazyWithRetry(() => import('@/pages/Appointments'));
const AdminDashboard = lazyWithRetry(() => import('@/pages/AdminDashboard'));
const Connections = lazyWithRetry(() => import('@/pages/Connections'));
const Chat = lazyWithRetry(() => import('@/pages/Chat'));
const SharedEquipment = lazyWithRetry(() => import('@/pages/SharedEquipment'));
const Prescriptions = lazyWithRetry(() => import('@/pages/Prescriptions'));
const Symptoms = lazyWithRetry(() => import('@/pages/Symptoms'));
const TriageIntake = lazyWithRetry(() => import('@/pages/TriageIntake'));
const TriageAssistant = lazyWithRetry(() => import('@/pages/TriageAssistant'));
const HealthcareProfessionals = lazyWithRetry(() => import('@/pages/HealthcareProfessionals'));
const HealthcareInstitutions = lazyWithRetry(() => import('@/pages/HealthcareInstitutions'));
const VideoDashboard = lazyWithRetry(() => import('@/pages/VideoDashboard'));
const Profile = lazyWithRetry(() => import('@/pages/Profile'));
const Settings = lazyWithRetry(() => import('@/pages/Settings'));
const SearchPage = lazyWithRetry(() => import('@/pages/SearchPage'));
const Testing = lazyWithRetry(() => import('@/pages/Testing'));
const Documentation = lazyWithRetry(() => import('@/pages/Documentation'));
const UserMarketplace = lazyWithRetry(() => import('@/pages/UserMarketplace'));
const Emergency = lazyWithRetry(() => import('@/pages/Emergency'));
const FHIRExchanges = lazyWithRetry(() => import('@/pages/FHIRExchanges'));
const PharmacyPortal = lazyWithRetry(() => import('@/pages/PharmacyPortal'));
const Marketplace = lazyWithRetry(() => import('@/pages/Marketplace'));
const ProviderDashboard = lazyWithRetry(() => import('@/pages/ProviderDashboard'));
const SuperAdminDashboard = lazyWithRetry(() => import('@/pages/SuperAdminDashboard'));
const HealthcareApplication = lazyWithRetry(() => import('@/pages/HealthcareApplication'));
const PharmacyInventory = lazyWithRetry(() => import('@/pages/PharmacyInventory'));
const PharmacyVerify = lazyWithRetry(() => import('@/pages/PharmacyVerify'));
const Terms = lazyWithRetry(() => import('@/pages/Terms'));
const Privacy = lazyWithRetry(() => import('@/pages/Privacy'));
const About = lazyWithRetry(() => import('@/pages/About'));
const Contact = lazyWithRetry(() => import('@/pages/Contact'));
const PaymentSuccess = lazyWithRetry(() => import('@/pages/PaymentSuccess'));
const PaymentCancel = lazyWithRetry(() => import('@/pages/PaymentCancel'));
const PaymentCancelled = lazyWithRetry(() => import('@/pages/PaymentCancelled'));
const NotFound = lazyWithRetry(() => import('@/pages/NotFound'));
const CreateAdmin = lazyWithRetry(() => import('@/pages/CreateAdmin'));
const Auth = lazyWithRetry(() => import('@/pages/Auth'));
const AIDiagnostics = lazyWithRetry(() => import('@/pages/AIDiagnostics'));
const Register = lazyWithRetry(() => import('@/pages/Register'));
const PatientRegistration = lazyWithRetry(() => import('@/pages/PatientRegistration'));
const ResetPassword = lazyWithRetry(() => import('@/pages/ResetPassword'));
const MedicalRecords = lazyWithRetry(() => import('@/pages/MedicalRecords'));
const VideoConsultations = lazyWithRetry(() => import('@/pages/VideoConsultations'));
const HealthDashboard = lazyWithRetry(() => import('@/pages/HealthDashboard'));
const Onboarding = lazyWithRetry(() => import('@/pages/Onboarding'));
const AdvancedDashboard = lazyWithRetry(() => import('@/pages/AdvancedDashboard'));
const BlockchainRecords = lazyWithRetry(() => import('@/pages/BlockchainRecords'));
const IoTMonitoring = lazyWithRetry(() => import('@/pages/IoTMonitoring'));
const HealthAnalytics = lazyWithRetry(() => import('@/pages/HealthAnalytics'));
const EmergencyResponse = lazyWithRetry(() => import('@/pages/EmergencyResponse'));
const PharmacyManagement = lazyWithRetry(() => import('@/pages/PharmacyManagement'));
const HospitalManagement = lazyWithRetry(() => import('@/pages/HospitalManagement'));
const LabManagement = lazyWithRetry(() => import('@/pages/LabManagement'));
const LabOrders = lazyWithRetry(() => import('@/pages/LabOrders'));
const Referrals = lazyWithRetry(() => import('@/pages/Referrals'));
const TheatrePage = lazyWithRetry(() => import('@/components/hospital/Theatre'));
const OPDPage = lazyWithRetry(() => import('@/components/hospital/OPD'));
const ICUPage = lazyWithRetry(() => import('@/pages/ICU'));
const MaternalChildPage = lazyWithRetry(() => import('@/pages/MaternalChildPage'));
const IPDWards = lazyWithRetry(() => import('@/pages/IPDWards'));
const ImagingPage = lazyWithRetry(() => import('@/pages/Imaging'));
const DrugStockPage = lazyWithRetry(() => import('@/pages/DrugStockPage'));
const HospitalInventoryPage = lazyWithRetry(() => import('@/pages/HospitalInventoryPage'));
const TeachingResearchPage = lazyWithRetry(() => import('@/pages/TeachingResearchPage'));
const ProcurementPage = lazyWithRetry(() => import('@/pages/Procurement'));
const Map = lazyWithRetry(() => import('@/pages/Map'));
const NotificationsPage = lazyWithRetry(() => import('@/pages/NotificationsPage'));
const HelpSupport = lazyWithRetry(() => import('@/pages/HelpSupport'));
const PrivacySecurityPage = lazyWithRetry(() => import('@/pages/PrivacySecurityPage'));
const Medications = lazyWithRetry(() => import('@/pages/Medications'));
const ProviderCalendar = lazyWithRetry(() => import('@/pages/ProviderCalendar'));
const ApplicationStatus = lazyWithRetry(() => import('@/pages/ApplicationStatus'));
const InstitutionPortal = lazyWithRetry(() => import('@/pages/InstitutionPortal'));
const InstitutionRegistration = lazyWithRetry(() => import('@/pages/InstitutionRegistration'));
const InstitutionStatus = lazyWithRetry(() => import('@/pages/InstitutionStatus'));
const InstitutionDashboard = lazyWithRetry(() => import('@/pages/InstitutionDashboard'));
const StaffDashboard = lazyWithRetry(() => import('@/pages/StaffDashboard'));
const InstitutionPersonnel = lazyWithRetry(() => import('@/pages/InstitutionPersonnel'));
const InstitutionPatients = lazyWithRetry(() => import('@/pages/InstitutionPatients'));
const InstitutionReports = lazyWithRetry(() => import('@/pages/InstitutionReports'));
const InstitutionAppointments = lazyWithRetry(() => import('@/pages/InstitutionAppointments'));
const InstitutionSettings = lazyWithRetry(() => import('@/pages/InstitutionSettings'));
const InstitutionDevices = lazyWithRetry(() => import('@/pages/InstitutionDevices'));
const AppointmentDetails = lazyWithRetry(() => import('@/pages/AppointmentDetails'));
const Wallet = lazyWithRetry(() => import('@/pages/Wallet'));
const Billing = lazyWithRetry(() => import('@/pages/Billing'));
const ProviderPortal = lazyWithRetry(() => import('@/pages/ProviderPortal'));
const ProviderProfile = lazyWithRetry(() => import('@/pages/ProviderProfile'));
const ProviderDetail = lazyWithRetry(() => import('@/pages/ProviderDetail'));
const VideoCall = lazyWithRetry(() => import('@/pages/VideoCall'));
const VisitSummary = lazyWithRetry(() => import('@/pages/VisitSummary'));
const AmbientScribe = lazyWithRetry(() => import('@/components/clinical/AmbientScribe'));
const Providers = lazyWithRetry(() => import('@/pages/Providers'));
const RoleManagement = lazyWithRetry(() => import('@/pages/RoleManagement'));
const IntakeForm = lazyWithRetry(() => import('@/pages/IntakeForm'));
const BookingConfirmed = lazyWithRetry(() => import('@/pages/BookingConfirmed'));
const Pricing = lazyWithRetry(() => import('@/pages/Pricing'));
const Founding = lazyWithRetry(() => import('@/pages/Founding'));
const InsuranceCards = lazyWithRetry(() => import('@/pages/InsuranceCards'));
const CostEstimatorPage = lazyWithRetry(() => import('@/pages/CostEstimatorPage'));
const WaitlistPage = lazyWithRetry(() => import('@/pages/WaitlistPage'));
const AppointmentReminders = lazyWithRetry(() => import('@/pages/AppointmentReminders'));
const AcceptInvitation = lazyWithRetry(() => import('@/pages/AcceptInvitation'));
const PublicQueueDisplay = lazyWithRetry(() => import('@/pages/PublicQueueDisplay'));
const SelfServiceKiosk = lazyWithRetry(() => import('@/pages/SelfServiceKiosk'));

// New Multi-Center & Enhanced Management Pages
const MultiCenterManagement = lazyWithRetry(() => import('@/pages/MultiCenterManagement'));
const FinancialControls = lazyWithRetry(() => import('@/pages/FinancialControls'));
const PatientFlowManagement = lazyWithRetry(() => import('@/pages/PatientFlowManagement'));
const EnhancedInventory = lazyWithRetry(() => import('@/pages/EnhancedInventory'));
const ProcedureManagement = lazyWithRetry(() => import('@/pages/ProcedureManagement'));
const CareTeamManagement = lazyWithRetry(() => import('@/pages/CareTeamManagement'));
const EnhancedDiagnostics = lazyWithRetry(() => import('@/pages/EnhancedDiagnostics'));
const ZambiaCompliance = lazyWithRetry(() => import('@/pages/ZambiaCompliance'));
const EnhancedTelemedicine = lazyWithRetry(() => import('@/pages/EnhancedTelemedicine'));
const AnalyticsReporting = lazyWithRetry(() => import('@/pages/AnalyticsReporting'));

// Enterprise Accounting & Zambia-Specific Features
const EnterpriseAccounting = lazyWithRetry(() => import('@/pages/EnterpriseAccounting'));
const ZraSmartInvoiceIntegration = lazyWithRetry(() => import('@/pages/ZraSmartInvoiceIntegration'));
const PayeTaxCalculations = lazyWithRetry(() => import('@/pages/PayeTaxCalculations'));
const MedicalShiftHR = lazyWithRetry(() => import('@/pages/MedicalShiftHR'));
const DenialWorkqueue = lazyWithRetry(() => import('@/components/billing/DenialWorkqueue'));
const PatientDeliveryTracking = lazyWithRetry(() => import('@/components/delivery/PatientDeliveryTracking'));
const CourierDeliveryDashboard = lazyWithRetry(() => import('@/components/delivery/CourierDeliveryDashboard'));
const ARTModule = lazyWithRetry(() => import('@/components/hospital/ARTModule'));
const CampManagement = lazyWithRetry(() => import('@/components/hospital/CampManagement'));
const IndentManagement = lazyWithRetry(() => import('@/components/hospital/IndentManagement'));
const EmailCampaigns = lazyWithRetry(() => import('@/components/hospital/EmailCampaigns'));

import { RoleRedirect } from '@/components/auth/RoleRedirect';

const AppContent = () => {
  const { user, isLoading, profile } = useAuth();
  const { availableRoles, loading: rolesLoading, rolesResolved } = useUserRoles();

  // Initialize Android Hardware Back Button listener
  useAndroidBackButton();

  // Track page views for analytics
  usePageTracking();
  const isNewUser = useMemo(() => {
    // The profile-setup gate is a PATIENT onboarding step. Anyone holding a
    // workspace role (institution staff/admin, clinician, pharmacy, …) must
    // not be hard-gated into it: their setup happens inside their own
    // workspace flows. Roles are the gate input (never profiles.role).
    //
    // Round-2 hardening (2026-12-02): the gate may only trust the role
    // set once the user_roles fetch has RESOLVED successfully. The first
    // fix only waited out `rolesLoading`, but a timed-out/errored fetch
    // settled a fabricated patient-only set with loading=false — and
    // this gate trusted it, bouncing multi-role staff to /onboarding on
    // first landing (second attempt worked once the fetch succeeded).
    // shouldGateToOnboarding encodes the full contract, incl. the
    // roles-still-loading ordering, and is unit-tested.
    return shouldGateToOnboarding({
      isProfileComplete: profile?.is_profile_complete,
      rolesLoading,
      rolesResolved,
      availableRoles,
    });
  }, [profile, rolesLoading, rolesResolved, availableRoles]);

  return (
    <SearchProvider>
      <MobileLayout>
        <ErrorBoundary>
        <div className="sticky top-0 z-50">
          <OfflineBanner />
        </div>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Public Routes */}
            {/* Landing page is eagerly imported — no Suspense needed */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/healthcare-professionals" element={<HealthcareProfessionals />} />
            <Route path="/healthcare-institutions" element={<HealthcareInstitutions />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/register" element={<Register />} />
            <Route path="/patient-registration" element={<PatientRegistration />} />
            <Route path="/accept-invitation" element={<AcceptInvitation />} />
            {/* Public search & provider pages (ZocDoc-style) */}
            <Route path="/search" element={<SearchPage />} />
            <Route path="/providers" element={<Providers />} />
            <Route path="/marketplace-users" element={<UserMarketplace />} />
            <Route path="/provider/:id" element={<ProviderDetail />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/founding" element={<Founding />} />
            <Route path="/queue-display" element={<Suspense fallback={<LoadingScreen />}><PublicQueueDisplay /></Suspense>} />
            <Route path="/kiosk" element={<Suspense fallback={<LoadingScreen />}><SelfServiceKiosk /></Suspense>} />
            <Route path="/booking-confirmed" element={<RouteGuard><BookingConfirmed /></RouteGuard>} />
            <Route path="/payment-cancelled" element={<Suspense fallback={<LoadingScreen />}><PaymentCancelled /></Suspense>} />
            <Route path="/reset-password" element={<Suspense fallback={<LoadingScreen />}><ResetPassword /></Suspense>} />
            <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route
              path="/auth"
              element={
                isLoading ? (
                  <LoadingScreen />
                ) : user ? (
                  <Navigate to="/dashboard" replace={true} />
                ) : (
                  <Auth />
                )
              }
            />

            {/* Landing page for unauthenticated users; authenticated users go to dashboard */}
            <Route
              path="/"
              element={
                isLoading ? (
                  <LoadingScreen />
                ) : user ? (
                  isNewUser ? (
                    <Navigate to="/onboarding" replace={true} />
                  ) : (
                    <Navigate to="/dashboard" replace={true} />
                  )
                ) : (
                  <Landing />
                )
              }
            />

            {/* Authenticated role-based dashboard redirect */}
            <Route
              path="/dashboard"
              element={
                isLoading ? (
                  <LoadingScreen />
                ) : user ? (
                  isNewUser ? (
                    <Navigate to="/onboarding" replace={true} />
                  ) : (
                    <RoleRedirect />
                  )
                ) : (
                  <Navigate to="/auth" replace={true} />
                )
              }
            />

            {/* Protected Routes with Role-Based Access Control */}
            <Route path="/onboarding" element={<RouteGuard><Onboarding /></RouteGuard>} />
            <Route path="/profile-setup" element={<Navigate to="/onboarding" replace />} />
            <Route path="/profile" element={<RouteGuard><Profile /></RouteGuard>} />
            <Route path="/settings" element={<RouteGuard><Settings /></RouteGuard>} />
            {/* search is now public above */}
            <Route path="/appointments" element={<RouteGuard><Appointments /></RouteGuard>} />
            <Route path="/admin-dashboard" element={<RouteGuard><AdminDashboard /></RouteGuard>} />
            <Route path="/fhir-exchanges" element={<RouteGuard><FHIRExchanges /></RouteGuard>} />
            <Route path="/provider-dashboard" element={<RouteGuard><ProviderDashboard /></RouteGuard>} />
            <Route path="/super-admin-dashboard" element={<RouteGuard requireRoles={["super_admin"]}><SuperAdminDashboard /></RouteGuard>} />
            <Route path="/pharmacy-inventory" element={<RouteGuard><PharmacyInventory /></RouteGuard>} />
            <Route path="/connections" element={<RouteGuard><Connections /></RouteGuard>} />
            <Route path="/chat" element={<RouteGuard><Chat /></RouteGuard>} />
            <Route path="/shared-equipment" element={<RouteGuard><SharedEquipment /></RouteGuard>} />
            <Route path="/prescriptions" element={<RouteGuard><Prescriptions /></RouteGuard>} />
            {/* Scan-to-verify barcode check at dispensing/administration (patient safety) */}
            <Route path="/pharmacy-verify" element={<RouteGuard><PharmacyVerify /></RouteGuard>} />
            {/* Legacy path: old bookmarks/links to the pharmacy Rx view land here */}
            <Route path="/pharmacy-rx" element={<Navigate to="/prescriptions" replace />} />
            <Route path="/symptoms" element={<RouteGuard><Symptoms /></RouteGuard>} />
            <Route path="/triage" element={<RouteGuard><TriageAssistant /></RouteGuard>} />
            <Route path="/doc-o-clock" element={<RouteGuard><TriageIntake /></RouteGuard>} />
            <Route path="/video-dashboard" element={<RouteGuard><VideoDashboard /></RouteGuard>} />
            {/* Legacy alias — role permissions reference /telemedicine; the suite lives at /video-consultations */}
            <Route path="/telemedicine" element={<RouteGuard><Navigate to="/video-consultations" replace /></RouteGuard>} />
            {/* Internal QA/dev pages — never linked in public nav. Super-admin only. */}
            <Route path="/testing" element={<RouteGuard requireRoles={["super_admin"]}><Testing /></RouteGuard>} />
            <Route path="/documentation" element={<RouteGuard requireRoles={["super_admin"]}><Documentation /></RouteGuard>} />
            {/* marketplace-users and emergency are now public above */}
            <Route path="/map" element={<RouteGuard><Map /></RouteGuard>} />
            <Route path="/marketplace" element={<RouteGuard><Marketplace /></RouteGuard>} />
            <Route path="/market" element={<RouteGuard><Navigate to="/marketplace" replace /></RouteGuard>} />
            <Route path="/pharmacy-portal" element={<RouteGuard><PharmacyPortal /></RouteGuard>} />
            <Route path="/healthcare-application" element={<RouteGuard><HealthcareApplication /></RouteGuard>} />
            <Route path="/create-admin" element={<RouteGuard requireRoles={["super_admin"]}><CreateAdmin /></RouteGuard>} />
            <Route path="/ai-diagnostics" element={<RouteGuard><AIDiagnostics /></RouteGuard>} />
            <Route path="/home" element={<RouteGuard><Home /></RouteGuard>} />
            <Route path="/medical-records" element={<RouteGuard><MedicalRecords /></RouteGuard>} />
            <Route path="/video-consultations" element={<RouteGuard><VideoConsultations /></RouteGuard>} />
            <Route path="/health-dashboard" element={<RouteGuard><HealthDashboard /></RouteGuard>} />
            <Route path="/wallet" element={<RouteGuard><Wallet /></RouteGuard>} />
            <Route path="/billing" element={<RouteGuard><Billing /></RouteGuard>} />
            <Route path="/insurance-cards" element={<RouteGuard><InsuranceCards /></RouteGuard>} />
            <Route path="/cost-estimator" element={<RouteGuard><CostEstimatorPage /></RouteGuard>} />
            <Route path="/waitlist" element={<RouteGuard><WaitlistPage /></RouteGuard>} />
            <Route path="/appointment-reminders" element={<RouteGuard><AppointmentReminders /></RouteGuard>} />

            {/* Advanced Features */}
            <Route path="/advanced-dashboard" element={<RouteGuard><AdvancedDashboard /></RouteGuard>} />
            <Route path="/blockchain-records" element={<RouteGuard><BlockchainRecords /></RouteGuard>} />
            <Route path="/iot-monitoring" element={<RouteGuard><IoTMonitoring /></RouteGuard>} />
            <Route path="/health-analytics" element={<RouteGuard><HealthAnalytics /></RouteGuard>} />
            <Route path="/emergency-response" element={<RouteGuard><EmergencyResponse /></RouteGuard>} />

            {/* Management Systems */}
            <Route path="/pharmacy-management" element={<RouteGuard><PharmacyManagement /></RouteGuard>} />
            <Route path="/hospital-management" element={<RouteGuard><HospitalManagement /></RouteGuard>} />
            <Route path="/lab-management" element={<RouteGuard><LabManagement /></RouteGuard>} />
            <Route path="/lab-orders" element={<RouteGuard requireRoles={['doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'radiologist']}><LabOrders /></RouteGuard>} />
            <Route path="/referrals" element={<RouteGuard requireRoles={['doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'radiologist']}><Referrals /></RouteGuard>} />
            <Route path="/theatre" element={<RouteGuard requireRoles={['doctor', 'specialist', 'clinical_officer', 'nurse', 'ot_staff']}><TheatrePage /></RouteGuard>} />
            <Route path="/opd" element={<RouteGuard requireRoles={['doctor', 'specialist', 'clinical_officer', 'nurse', 'receptionist', 'triage_staff']}><OPDPage /></RouteGuard>} />
            <Route path="/icu" element={<RouteGuard requireRoles={['doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'nurse', 'registered_nurse', 'enrolled_nurse']}><ICUPage /></RouteGuard>} />
            <Route path="/maternal-child" element={<RouteGuard requireRoles={['doctor', 'midwife', 'nurse', 'clinical_officer']}><MaternalChildPage /></RouteGuard>} />
            <Route path="/ipd-wards" element={<RouteGuard requireRoles={['doctor', 'nurse', 'clinical_officer', 'receptionist']}><IPDWards /></RouteGuard>} />
            <Route path="/imaging" element={<RouteGuard requireRoles={['doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'radiologist', 'radiographer']}><ImagingPage /></RouteGuard>} />
            <Route path="/drug-stock" element={<RouteGuard requireRoles={['pharmacist', 'doctor', 'specialist', 'clinical_officer', 'institution_admin', 'inventory_manager']}><DrugStockPage /></RouteGuard>} />
            <Route path="/hospital-inventory" element={<RouteGuard requireRoles={['pharmacist', 'doctor', 'specialist', 'clinical_officer', 'institution_admin', 'inventory_manager']}><HospitalInventoryPage /></RouteGuard>} />
            <Route path="/teaching-research" element={<RouteGuard requireRoles={['doctor', 'specialist', 'institution_admin']}><TeachingResearchPage /></RouteGuard>} />
            <Route path="/procurement" element={<RouteGuard requireRoles={['institution_admin', 'inventory_manager', 'cxo']}><ProcurementPage /></RouteGuard>} />

            {/* Additional User Pages */}
            <Route path="/notifications" element={<RouteGuard><NotificationsPage /></RouteGuard>} />
            {/* Patient-facing help: knowledge base + own support tickets (staff-only before) */}
            <Route path="/help" element={<RouteGuard><HelpSupport /></RouteGuard>} />
            <Route path="/privacy-security" element={<RouteGuard><PrivacySecurityPage /></RouteGuard>} />
            <Route path="/medications" element={<RouteGuard><Medications /></RouteGuard>} />
            <Route path="/provider-calendar" element={<RouteGuard><ProviderCalendar /></RouteGuard>} />

            {/* Institution & Application Management */}
            <Route path="/application-status" element={<RouteGuard><ApplicationStatus /></RouteGuard>} />
            <Route path="/institution-portal" element={<RouteGuard><InstitutionPortal /></RouteGuard>} />
            <Route path="/institution-registration" element={<RouteGuard><InstitutionRegistration /></RouteGuard>} />
            <Route path="/institution-status" element={<RouteGuard><InstitutionStatus /></RouteGuard>} />
            <Route path="/institution-dashboard" element={<RouteGuard><InstitutionDashboard /></RouteGuard>} />
            <Route path="/staff-dashboard" element={<RouteGuard><StaffDashboard /></RouteGuard>} />
            <Route path="/institution/personnel" element={<RouteGuard><InstitutionPersonnel /></RouteGuard>} />
            <Route path="/institution/patients" element={<RouteGuard><InstitutionPatients /></RouteGuard>} />
            <Route path="/institution/reports" element={<RouteGuard><InstitutionReports /></RouteGuard>} />
            <Route path="/institution/appointments" element={<RouteGuard><InstitutionAppointments /></RouteGuard>} />
            <Route path="/institution/settings" element={<RouteGuard><InstitutionSettings /></RouteGuard>} />
            <Route path="/institution/devices" element={<RouteGuard><InstitutionDevices /></RouteGuard>} />
            <Route path="/appointments/:id" element={<RouteGuard><AppointmentDetails /></RouteGuard>} />

            {/* Multi-Center & Enhanced Management Routes */}
            <Route path="/multi-center" element={<RouteGuard><MultiCenterManagement /></RouteGuard>} />
            <Route path="/financial-controls" element={<RouteGuard><FinancialControls /></RouteGuard>} />
            <Route path="/patient-flow" element={<RouteGuard><PatientFlowManagement /></RouteGuard>} />
            <Route path="/enhanced-inventory" element={<RouteGuard><EnhancedInventory /></RouteGuard>} />
            <Route path="/procedure-management" element={<RouteGuard><ProcedureManagement /></RouteGuard>} />
            <Route path="/care-team" element={<RouteGuard><CareTeamManagement /></RouteGuard>} />
            <Route path="/enhanced-diagnostics" element={<RouteGuard><EnhancedDiagnostics /></RouteGuard>} />
            <Route path="/zambia-compliance" element={<RouteGuard><ZambiaCompliance /></RouteGuard>} />
            <Route path="/enhanced-telemedicine" element={<RouteGuard><EnhancedTelemedicine /></RouteGuard>} />
            <Route path="/analytics-reporting" element={<RouteGuard><AnalyticsReporting /></RouteGuard>} />

            {/* Enterprise Accounting & Zambia-Specific Features */}
            <Route path="/enterprise-accounting" element={<RouteGuard><EnterpriseAccounting /></RouteGuard>} />
            <Route path="/zra-smart-invoice" element={<RouteGuard><ZraSmartInvoiceIntegration /></RouteGuard>} />
            <Route path="/paye-calculations" element={<RouteGuard><PayeTaxCalculations /></RouteGuard>} />
            <Route path="/medical-shift-hr" element={<RouteGuard><MedicalShiftHR /></RouteGuard>} />
            <Route path="/denial-workqueue" element={<RouteGuard><DenialWorkqueue /></RouteGuard>} />
            <Route path="/my-deliveries" element={<RouteGuard><PatientDeliveryTracking /></RouteGuard>} />
            <Route path="/courier-deliveries" element={<RouteGuard><CourierDeliveryDashboard /></RouteGuard>} />
            <Route path="/art" element={<RouteGuard><ARTModule /></RouteGuard>} />
            <Route path="/camps" element={<RouteGuard><CampManagement /></RouteGuard>} />
            <Route path="/indents" element={<RouteGuard><IndentManagement /></RouteGuard>} />
            <Route path="/email-campaigns" element={<RouteGuard><EmailCampaigns /></RouteGuard>} />

            {/* Provider & Video */}
            <Route path="/provider-portal" element={<RouteGuard><ProviderPortal /></RouteGuard>} />
            <Route path="/provider-profile/:id" element={<RouteGuard><ProviderProfile /></RouteGuard>} />
            {/* provider/:id and providers are now public above */}
            <Route path="/video-call/:roomId" element={<RouteGuard><VideoCall /></RouteGuard>} />
            <Route path="/visit-summary/:consultationId" element={<RouteGuard><VisitSummary /></RouteGuard>} />
            <Route path="/ambient-scribe/:consultationId?" element={<RouteGuard><AmbientScribe /></RouteGuard>} />
            <Route path="/role-management" element={<RouteGuard requireRoles={["super_admin"]}><RoleManagement /></RouteGuard>} />
            <Route path="/intake-form" element={<RouteGuard><IntakeForm /></RouteGuard>} />

            {/* Payment Routes */}
            <Route path="/payment-success" element={<RouteGuard><PaymentSuccess /></RouteGuard>} />
            <Route path="/payment-cancel" element={<RouteGuard><PaymentCancel /></RouteGuard>} />

            {/* Catch all route - 404 handler */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </MobileLayout>
    </SearchProvider>
  );
};

// Simplified App Content Component — prefetching deferred to after interaction
const AppContentWithPreload: React.FC = React.memo(() => {
  return <AppContent />;
});

AppContentWithPreload.displayName = 'AppContentWithPreload';

// Main App Component with Authentication and Routing
const App: React.FC = () => {
  return (
    <HelmetProvider>
      <AuthProvider>
        <UserRolesProvider>
          <AccessibilityProvider>
            <Router>
              <div className="App">
                <PageTitleManager />
                <RouteSeo />
                <RouteAnnouncer />
                <ScrollToTop />
                <TwoFactorGate>
                  <AppContentWithPreload />
                </TwoFactorGate>
              </div>
            </Router>

          </AccessibilityProvider>
        </UserRolesProvider>
      </AuthProvider>
    </HelmetProvider>
  );
};

export default App;
