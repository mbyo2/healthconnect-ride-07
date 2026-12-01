// Role-based permissions and route definitions
// Re-export from centralized config
export {
  USER_ROLES, COMMON_ROUTES, PROVIDER_CORE_ROUTES, INSTITUTION_OPERATIONAL_ROUTES,
  INSTITUTION_MANAGEMENT_ROUTES,
  PUBLIC_ROUTES, ROLE_META, ROLE_PRIORITY,
  CONSULTABLE_PROVIDER_ROLES, ALL_CLINICIAN_ROLES, PRESCRIBING_ROLES,
  NURSING_ROLES, COMMUNITY_ROLES, PHARMACY_SIDE_ROLES, LAB_SIDE_ROLES,
} from '@/config/roleConfig';
export type { UserRole, RoleMeta } from '@/config/roleConfig';

import {
  USER_ROLES, COMMON_ROUTES, PROVIDER_CORE_ROUTES, INSTITUTION_OPERATIONAL_ROUTES,
  INSTITUTION_MANAGEMENT_ROUTES,
  PUBLIC_ROUTES, ROLE_META, ROLE_PRIORITY,
} from '@/config/roleConfig';
import type { UserRole } from '@/config/roleConfig';

const dedupeRoutes = (routes: string[]) => [...new Set(routes)];

// Back-office trim (CEO-approved 2026-11-11): /pharmacy-management and
// /lab-management are module-owner surfaces — getRoleNavigation offers them
// only to the pharmacy/lab roles, institution_admin, admin and super_admin.
// The facility back-office roles (receptionist, hr_manager, cxo,
// billing_staff, finance_manager, inventory_manager, maintenance_manager,
// medical_records_officer) held both routes silently via the
// INSTITUTION_OPERATIONAL_ROUTES bundle although no menu offers them those
// pages. Those roles compose from this filtered bundle instead. The bundle
// itself is unchanged, so every menu-listed role keeps full access.
const INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE = INSTITUTION_OPERATIONAL_ROUTES.filter(
  (r) => r !== '/pharmacy-management' && r !== '/lab-management',
);

// ─── Per-role permissions ───────────────────────────────────────────
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  // ── Patient ──────────────────────────────────────────────
  [USER_ROLES.PATIENT]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/symptoms',
    '/appointments',
    '/appointments/:id',
    '/appointment-reminders',
    '/chat',
    '/prescriptions',
    '/wallet',
    '/my-deliveries',
    '/insurance-cards',
    '/cost-estimator',
    '/waitlist',
    '/emergency',
    '/healthcare-professionals',
    '/healthcare-institutions',
    '/connections',
    '/ai-diagnostics',
    '/health-analytics',
    '/emergency-response',
    '/telemedicine',
    '/map',
    '/search',
    '/medical-records',
    '/video-consultations',
    '/video-dashboard',     // patient telehealth entry — onboarding "Video Consultation" step routes here
    '/video-call/:roomId',
    '/health-dashboard',
    '/marketplace-users',
    '/marketplace',
    '/medications',
    '/intake-form',
    '/provider/:id',
    '/provider-profile/:id',
    '/booking-confirmed',
    '/iot-monitoring',
    '/triage',              // AI triage intake — the booking front door
    '/doc-o-clock',
  ]),

  // ── Doctor (Individual Consultant) ───────────────────────
  [USER_ROLES.DOCTOR]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order lab tests & receive results
    '/imaging',             // order imaging & receive radiology reports
    '/referrals',           // refer patients to facilities & specialists
    '/icu',                 // ICU bed & observation management
    '/ipd-wards',           // inpatient ward & bed management
    '/theatre',             // operating theatre schedule & OT booking
    '/drug-stock',         // institutional drug inventory
    '/hospital-inventory', // general hospital stock (sibling route)
    '/teaching-research',    // teaching hospital: rotations, research, case discussions
    '/opd',                 // outpatient queue, triage & check-in
    '/prescriptions',       // doctors can prescribe
    '/ambient-scribe',      // AI consultation notes
    '/art',                 // fertility/ART/IVF module
    '/camps',               // health camp management
    '/indents',             // department supply requests
    '/ai-diagnostics',      // clinical decision support
    '/telemedicine',
    '/medications',
    '/health-analytics',    // patient trends & outcomes
    '/emergency-response',  // menu (Emergency Response) includes doctors
      '/maternal-child',     // ANC/delivery/immunization registers
]),

  // ── Specialist (same scope as Doctor) ────────────────────
  [USER_ROLES.SPECIALIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order lab tests & receive results
    '/imaging',             // order imaging & receive radiology reports
    '/referrals',           // refer patients to facilities & specialists
    '/icu',                 // ICU bed & observation management
    '/theatre',             // operating theatre schedule & OT booking
    '/hospital-inventory', // general hospital stock
    '/teaching-research',    // teaching hospital: rotations, research, case discussions
    '/opd',                 // outpatient queue, triage & check-in
    '/prescriptions',       // specialists can prescribe
    '/ambient-scribe',      // AI consultation notes
    '/ai-diagnostics',      // clinical decision support
    '/telemedicine',
    '/medications',
    '/health-analytics',    // patient trends & outcomes
  ]),

  // ── Nurse (Solo Consultant) ──────────────────────────────
  [USER_ROLES.NURSE]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/medications',         // medication administration
    '/ipd-wards',           // inpatient ward & bed management
    '/icu',                 // ICU bed & observation management
    '/theatre',             // operating theatre schedule & OT booking
    '/opd',                 // outpatient queue, triage & check-in
    '/iot-monitoring',      // vitals monitoring
    '/health-analytics',    // patient health trends
    '/telemedicine',
    '/emergency-response',  // menu (Emergency Response) includes nurses
      '/maternal-child',     // ANC/delivery/immunization registers
]),

  // ── Radiologist ──────────────────────────────────────────
  [USER_ROLES.RADIOLOGIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order imaging-correlated lab tests
    '/imaging',             // imaging orders & radiology reporting
    '/referrals',           // refer patients to facilities & specialists
    '/ai-diagnostics',      // imaging AI support
    '/medications',
    '/health-analytics',    // performance analytics
  ]),

  // ── Generic Health Personnel (legacy catch-all provider) ─
  [USER_ROLES.HEALTH_PERSONNEL]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    // NOTE: '/prescriptions' intentionally NOT granted here — only the five
    // legal prescribing professions (PRESCRIBING_ROLES) and pharmacy dispense
    // roles may open the prescription board. Non-prescribing clinicians must
    // not inherit write access through this generic catch-all.
    '/ai-diagnostics',
    '/telemedicine',
    '/health-analytics',
    '/medications',
    '/emergency-response',  // menu (Emergency Response) includes health_personnel
    // NOTE: removed pharmacy-portal, pharmacy-inventory, pharmacy-management,
    //       hospital-management, lab-management — those belong to their own roles
  ]),

  // ── Pharmacist (individual) ──────────────────────────────
  [USER_ROLES.PHARMACIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/pharmacy-portal',
    '/pharmacy-inventory',
    '/pharmacy-management',
    '/pharmacy-verify',      // barcode medication verification
    '/drug-stock',          // institutional drug inventory
    '/hospital-inventory', // general hospital stock (sibling route)
    '/institution/personnel', // staff invitations — needed for maker/checker QA
    '/prescriptions',
    '/wallet',
    '/marketplace',
    '/map',
    '/search',
    '/chat',
    '/medications',
    '/connections',         // customer records
  ]),

  // ── Pharmacy (business entity) ───────────────────────────
  [USER_ROLES.PHARMACY]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/pharmacy-portal',
    '/pharmacy-inventory',
    '/pharmacy-management',
    '/institution/personnel', // staff invitations — needed for maker/checker QA
    '/prescriptions',
    '/wallet',
    '/marketplace',
    '/map',
    '/search',
    '/chat',
    '/medications',
    '/connections',         // customer records
  ]),

  // ── Lab Technician ───────────────────────────────────────
  [USER_ROLES.LAB_TECHNICIAN]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/lab-management',
    '/ai-diagnostics',
    '/wallet',
    '/map',
    '/search',
    '/chat',
    '/medical-records',
    '/medications',
    '/connections',         // patient lookup
  ]),

  // ── Pathologist (same scope as Lab Technician) ────────────
  [USER_ROLES.PATHOLOGIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/lab-management',
    '/ai-diagnostics',
    '/wallet',
    '/map',
    '/search',
    '/chat',
    '/medical-records',
    '/medications',
    '/connections',         // patient lookup
  ]),

  // ── Phlebotomist (same scope as Lab Technician) ───────────
  [USER_ROLES.PHLEBOTOMIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/lab-management',
    '/ai-diagnostics',
    '/wallet',
    '/map',
    '/search',
    '/chat',
    '/medical-records',
    '/medications',
    '/connections',         // patient lookup
  ]),

  // ── Lab (business entity) ────────────────────────────────
  [USER_ROLES.LAB]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/lab-management',
    '/ai-diagnostics',
    '/wallet',
    '/map',
    '/search',
    '/chat',
    '/medications',
    '/medical-records',     // results & reports
    '/connections',         // patient records
  ]),

  // ── Institution Admin ────────────────────────────────────
  [USER_ROLES.INSTITUTION_ADMIN]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/teaching-research',    // teaching hospital: rotations, research, case discussions
    '/institution-registration',
    '/institution-status',
    '/institution/personnel',
    '/institution/patients',
    '/institution/reports',
    '/institution/appointments',
    '/institution/settings',
    '/drug-stock',          // institutional drug inventory
    '/hospital-inventory', // general hospital stock (sibling route)
    '/institution/devices',
    '/email-campaigns',     // patient email campaigns
    '/camps',               // health camp management
    '/indents',             // department supply requests
    '/appointments',
    '/appointments/:id',
    '/chat',
    '/wallet',
    '/map',
    '/search',
    '/healthcare-institutions',
    '/hospital-management',
    '/procurement',            // purchase orders & supplier management
    '/pharmacy-inventory',     // medical supplies inventory
    // Menu parity (2026-11-11): getRoleNavigation below already offers
    // institution_admin the Pharmacy Portal, Pharmacy Management and Lab
    // Management — the matrix must grant what the menu promises, or the
    // route guard bounces institution admins off their own modules.
    '/pharmacy-portal',
    '/pharmacy-management',
    '/lab-management',
    '/medications',
    ...INSTITUTION_MANAGEMENT_ROUTES, // network admin surface (multi-center, finance, ZRA…)
  ]),

  // ── Institution Staff ────────────────────────────────────
  [USER_ROLES.INSTITUTION_STAFF]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/chat',                  // menu (Messages) includes institution_staff
    '/medical-records',
    '/hospital-management',
    '/pharmacy-portal',       // DB is_pharmacy_operator() includes staff
    '/pharmacy-inventory',
    '/medications',
  ]),

  // ── Facility operations roles (same scope as Institution Staff) ──
  // Reception, HR, CXO, OT, billing, inventory, triage, maintenance and
  // ambulance staff work inside the institution workspace.
  [USER_ROLES.RECEPTIONIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/opd',                 // outpatient queue, triage & check-in
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/ipd-wards',           // inpatient ward & bed management
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.HR_MANAGER]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/opd',                 // outpatient queue, triage & check-in
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.CXO]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/procurement',            // purchase orders & supplier management
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.OT_STAFF]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.BILLING_STAFF]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.FINANCE_MANAGER]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/settings',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/enterprise-accounting',
    '/zra-smart-invoice',
    '/denial-workqueue',
  ]),
  [USER_ROLES.INVENTORY_MANAGER]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/drug-stock',            // institutional drug inventory
    '/hospital-inventory', // general hospital stock (sibling route)
    '/procurement',            // purchase orders & supplier management
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.TRIAGE_STAFF]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.MAINTENANCE_MANAGER]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),
  [USER_ROLES.AMBULANCE_STAFF]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/institution-portal',
    '/institution-dashboard',
    '/institution/patients',
    '/institution/personnel',
    '/institution/reports',
    '/institution/appointments',
    '/institution/devices',
    '/appointments',
    '/appointments/:id',
    '/wallet',
    '/medical-records',
    '/hospital-management',
    '/pharmacy-inventory',
    '/medications',
  ]),

  // ── Courier (delivery driver/biker) ──────────────────────
  [USER_ROLES.COURIER]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/courier-deliveries',
    '/wallet',
    '/chat',
    '/map',
  ]),

  // ── Admin ────────────────────────────────────────────────
  [USER_ROLES.ADMIN]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/admin-dashboard',
    '/wallet',
    // Menu parity (2026-11-11): the navigation already lists admin on
    // Messages, Map and IoT Monitoring — grant what the menu promises.
    '/chat',
    '/map',
    '/iot-monitoring',
    '/healthcare-application',
    '/hospital-management',
    '/pharmacy-management',
    '/lab-management',
    '/ai-diagnostics',
    '/advanced-dashboard',
    '/health-analytics',
    '/emergency-response',
    '/medications',
    '/provider-calendar',
    '/testing',
    '/documentation',
  ]),

  // ── Support ──────────────────────────────────────────────
  [USER_ROLES.SUPPORT]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/staff-dashboard',
    '/admin-dashboard',
    '/chat',
    '/search',
    '/healthcare-application',
    '/medical-records',     // view patient records for support
    '/appointments',        // view appointments for support
  ]),

  // ── Medical Licentiate Practitioner (degree clinician, HPCZ) ──
  [USER_ROLES.MEDICAL_LICENTIATE]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order lab tests & receive results
    '/referrals',           // refer patients to facilities & specialists
    '/icu',                 // ICU bed & observation management
    '/prescriptions',       // licensed to prescribe
    '/ai-diagnostics',      // clinical decision support
    '/telemedicine',
    '/medications',
    '/health-analytics',
  ]),

  // ── Clinical Officer General (HPCZ — primary-care backbone) ──
  [USER_ROLES.CLINICAL_OFFICER]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order lab tests & receive results
    '/imaging',             // order imaging & receive radiology reports
    '/referrals',           // refer patients to facilities & specialists
    '/icu',                 // ICU bed & observation management
    '/theatre',             // operating theatre schedule & OT booking
    '/hospital-inventory', // general hospital stock
    '/opd',                 // outpatient queue, triage & check-in
    '/ipd-wards',           // inpatient ward & bed management
    '/prescriptions',       // licensed to prescribe
    '/ai-diagnostics',
    '/telemedicine',
    '/medications',
    '/health-analytics',
    '/emergency-response',  // menu (Emergency Response) includes clinical officers
      '/maternal-child',     // ANC/delivery/immunization registers
]),

  // ── Dentist / Dental Surgeon (HPCZ) ──────────────────────────
  [USER_ROLES.DENTIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/lab-orders',          // order lab tests & receive results
    '/referrals',           // refer patients to facilities & specialists
    '/prescriptions',
    '/ai-diagnostics',
    '/telemedicine',
    '/medications',
    '/health-analytics',
  ]),

  // ── Dental Therapist / Hygienist (HPCZ) ──────────────────────
  [USER_ROLES.DENTAL_THERAPIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',
    '/health-analytics',
    '/medications',
  ]),

  // ── Registered Nurse (NMCZ) ──────────────────────────────────
  [USER_ROLES.REGISTERED_NURSE]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/medications',         // medication administration
    '/iot-monitoring',      // vitals monitoring
    '/health-analytics',
    '/telemedicine',
    '/emergency-response',  // menu (Emergency Response) includes registered nurses
  ]),

  // ── Enrolled Nurse (NMCZ) ────────────────────────────────────
  [USER_ROLES.ENROLLED_NURSE]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/medications',
    '/iot-monitoring',
    '/health-analytics',
    '/telemedicine',
  ]),

  // ── Midwife — registered/enrolled (NMCZ) ─────────────────────
  [USER_ROLES.MIDWIFE]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/medications',
    '/iot-monitoring',
    '/health-analytics',
    '/telemedicine',
      '/maternal-child',     // ANC/delivery/immunization registers
]),

  // ── Pharmacy Technologist / Dispenser (HPCZ) ─────────────────
  [USER_ROLES.PHARMACY_TECHNOLOGIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/pharmacy-portal',
    '/pharmacy-inventory',
    '/pharmacy-management',
    '/institution/personnel', // staff invitations — needed for maker/checker QA
    '/prescriptions',
    '/wallet',
    '/marketplace',
    '/map',
    '/search',
    '/chat',
    '/medications',
    '/connections',
  ]),

  // ── Wholesale Pharmacy (ZAMRA-licensed distributor) ──────────
  // B2B supply only — no direct patient dispensing, no prescriptions.
  [USER_ROLES.WHOLESALE_PHARMACY]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/pharmacy-portal', // role landing page — must stay in its own permission set
    '/pharmacy-inventory',
    '/pharmacy-management',
    '/institution/personnel', // staff invitations — needed for maker/checker QA
    '/institution-dashboard', // wholesale distributors are facility admins too
    '/marketplace',
    '/wallet',
    '/map',
    '/search',
    '/chat',
    '/medications',
    '/connections',
  ]),

  // ── Radiographer / Imaging Technologist (HPCZ) ───────────────
  [USER_ROLES.RADIOGRAPHER]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/imaging',             // perform imaging orders (acquire) — the cadre
                            // that runs the scanner; final reporting stays
                            // radiologist-gated (see imaging_results RLS)
    '/ai-diagnostics',      // imaging AI support
    '/health-analytics',
    '/telemedicine',        // teleradiology
  ]),

  // ── Physiotherapist (HPCZ) ───────────────────────────────────
  [USER_ROLES.PHYSIOTHERAPIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',        // telerehabilitation
    '/health-analytics',
    '/iot-monitoring',      // rehab / activity monitoring
  ]),

  // ── Occupational Therapist (HPCZ) ────────────────────────────
  [USER_ROLES.OCCUPATIONAL_THERAPIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Nutritionist & Dietician (HPCZ) ──────────────────────────
  [USER_ROLES.NUTRITIONIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Optometrist (HPCZ) ───────────────────────────────────────
  [USER_ROLES.OPTOMETRIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Optician (HPCZ) ──────────────────────────────────────────
  // Dispenses glasses/contacts from optical prescriptions (the
  // OpticianWorkflow workspace on the provider dashboard) — distinct
  // from the optometrist, who performs eye exams. No orthodox
  // prescribing: '/prescriptions' is intentionally NOT granted.
  [USER_ROLES.OPTICIAN]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Clinical Psychologist (HPCZ) ─────────────────────────────
  [USER_ROLES.PSYCHOLOGIST]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/telemedicine',        // telecounselling
    '/health-analytics',
  ]),

  // ── Environmental Health Officer (HPCZ) ──────────────────────
  [USER_ROLES.ENVIRONMENTAL_HEALTH_OFFICER]: dedupeRoutes([
    ...COMMON_ROUTES,
    // Field cadre: not bookable for consultations — no video-consultation
    // routes (those live in PROVIDER_CORE_ROUTES for consultable roles).
    ...PROVIDER_CORE_ROUTES.filter(r => !r.startsWith('/video')),
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Community Health Worker / Assistant ──────────────────────
  [USER_ROLES.COMMUNITY_HEALTH_WORKER]: dedupeRoutes([
    ...COMMON_ROUTES,
    // Field cadre: not bookable for consultations — no video-consultation routes.
    ...PROVIDER_CORE_ROUTES.filter(r => !r.startsWith('/video')),
    '/symptoms',            // household screening
    '/telemedicine',
    '/health-analytics',
  ]),

  // ── Traditional Practitioner (THPCZ-registered) ──────────────
  // Consults + records + referrals only — no orthodox prescribing.
  [USER_ROLES.TRADITIONAL_PRACTITIONER]: dedupeRoutes([
    ...COMMON_ROUTES,
    ...PROVIDER_CORE_ROUTES,
    '/symptoms',
    '/telemedicine',
  ]),

  // ── Medical Records / Health Information Officer ─────────────
  [USER_ROLES.MEDICAL_RECORDS_OFFICER]: dedupeRoutes([
    ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
    '/medical-records',
    '/wallet',
  ]),

  // ── Super Admin (everything) ─────────────────────────────
  [USER_ROLES.SUPER_ADMIN]: dedupeRoutes([
    ...COMMON_ROUTES,
    '/symptoms',
    '/appointments',
    '/appointments/:id',
    '/chat',
    '/prescriptions',
    '/wallet',
    '/emergency',
    '/healthcare-professionals',
    '/healthcare-institutions',
    '/connections',
    '/ai-diagnostics',
    '/iot-monitoring',
    '/health-analytics',
    '/telemedicine',
    '/blockchain-records',
    '/map',
    '/search',
    '/medical-records',
    '/video-consultations',
    '/health-dashboard',
    '/marketplace-users',
    '/marketplace',
    '/provider-dashboard',
    '/provider-portal',
    '/pharmacy-portal',
    '/pharmacy-inventory',
    '/healthcare-application',
    '/lab-management',
    '/institution-portal',
    '/hospital-management',
    '/pharmacy-management',
    '/admin-dashboard',
    '/super-admin-dashboard',
    '/create-admin',
    '/advanced-dashboard',
    '/emergency-response',
    '/medications',
    '/provider-calendar',
    '/testing',
    '/documentation',
    '/role-management',
  ])
};

// Role permission EXTENSIONS (INSTITUTION_OPERATIONAL_ROUTES imported from
// config). These UNION with the literal sets above — they must never
// silently replace them. The pre-fix overwrite form demoted `specialist`
// to a subset of `doctor` (losing lab-orders/imaging/icu/theatre) and
// stripped core routes from several facility roles; every assignment
// below therefore spreads the existing set first.

ROLE_PERMISSIONS[USER_ROLES.RECEPTIONIST] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.RECEPTIONIST] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/appointments',
  '/appointments/:id',
]);

ROLE_PERMISSIONS[USER_ROLES.HR_MANAGER] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.HR_MANAGER] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/institution/personnel',
  '/institution/reports',
  '/institution/settings',
  '/medical-shift-hr',      // shift/HR management
  '/wallet',
]);

ROLE_PERMISSIONS[USER_ROLES.CXO] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.CXO] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  ...INSTITUTION_MANAGEMENT_ROUTES, // network admin surface (multi-center, finance, ZRA…)
  '/institution/reports',
  '/institution/personnel',
  '/institution/settings',
  '/institution/devices',
  '/hospital-management',
  '/wallet',
  '/health-analytics',
  '/advanced-dashboard',
]);

ROLE_PERMISSIONS[USER_ROLES.OT_STAFF] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.OT_STAFF] || []),
  '/staff-dashboard',
  ...COMMON_ROUTES,
  '/institution-dashboard',
  '/theatre',             // operating theatre schedule & OT booking
    '/opd',                 // outpatient queue, triage & check-in
  '/appointments',
  '/appointments/:id',
  '/medical-records',
  '/chat',
  '/emergency',
]);

ROLE_PERMISSIONS[USER_ROLES.PHLEBOTOMIST] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.PHLEBOTOMIST] || []),
  ...COMMON_ROUTES,
  '/lab-management',
  '/medical-records',
  '/connections',
  '/map',
  '/search',
  '/chat',
]);

ROLE_PERMISSIONS[USER_ROLES.BILLING_STAFF] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.BILLING_STAFF] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/pharmacy-portal',   // DB is_pharmacy_operator() includes billing staff
  '/wallet',
  '/institution/reports',
  '/prescriptions',
]);

ROLE_PERMISSIONS[USER_ROLES.FINANCE_MANAGER] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.FINANCE_MANAGER] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/wallet',
  '/institution/reports',
  '/institution/settings',
  '/enterprise-accounting',
  '/zra-smart-invoice',
  '/denial-workqueue',
]);

ROLE_PERMISSIONS[USER_ROLES.INVENTORY_MANAGER] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.INVENTORY_MANAGER] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/pharmacy-portal',   // DB is_pharmacy_operator() includes inventory managers
  '/pharmacy-inventory',
  '/institution/reports',
  '/medications',
]);

ROLE_PERMISSIONS[USER_ROLES.TRIAGE_STAFF] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.TRIAGE_STAFF] || []),
  '/staff-dashboard',
  ...COMMON_ROUTES,
  '/institution-dashboard',
  '/triage',
  '/opd',
  '/appointments',
  '/appointments/:id',
  '/medical-records',
  '/emergency',
  '/chat',
  '/search',
]);

ROLE_PERMISSIONS[USER_ROLES.MAINTENANCE_MANAGER] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.MAINTENANCE_MANAGER] || []),
  '/staff-dashboard',
  ...INSTITUTION_OPERATIONAL_ROUTES_BACK_OFFICE,
  '/institution/devices',
  '/institution/reports',
  '/institution/settings',
]);

ROLE_PERMISSIONS[USER_ROLES.SPECIALIST] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.SPECIALIST] || []),
  ...COMMON_ROUTES,
  ...PROVIDER_CORE_ROUTES,
  '/prescriptions',
  '/ai-diagnostics',
  '/telemedicine',
  '/health-analytics',
  '/medications',
]);

ROLE_PERMISSIONS[USER_ROLES.AMBULANCE_STAFF] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.AMBULANCE_STAFF] || []),
  '/staff-dashboard',
  ...COMMON_ROUTES,
  '/institution-dashboard',
  '/emergency',
  '/emergency-response',
  '/map',
  '/chat',
  '/appointments',
]);

ROLE_PERMISSIONS[USER_ROLES.COURIER] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.COURIER] || []),
  ...COMMON_ROUTES,
  '/courier-deliveries',
  '/wallet',
  '/chat',
  '/map',
]);

ROLE_PERMISSIONS[USER_ROLES.PATHOLOGIST] = dedupeRoutes([
  ...(ROLE_PERMISSIONS[USER_ROLES.PATHOLOGIST] || []),
  ...COMMON_ROUTES,
  '/lab-management',
  '/medical-records',
  '/connections',
  '/wallet',
  '/map',
  '/search',
  '/ai-diagnostics',
]);

Object.keys(ROLE_PERMISSIONS).forEach(role => {
  ROLE_PERMISSIONS[role] = dedupeRoutes(ROLE_PERMISSIONS[role] || []);
});

// (ROLE_LANDING_PAGES was deleted in the 2026-10-25 completeness pass:
// it was a second, contradictory landing map — it sent every facility-ops
// role to /institution-dashboard while ROLE_META sends them to
// /staff-dashboard — and nothing imported it. Landing pages have exactly
// one source: ROLE_PRIORITY + ROLE_META via getRoleLandingPage below.)

// PUBLIC_ROUTES imported from config

// Check if a user has permission to access a route (supports multiple roles)
export const hasRoutePermission = (userRoles: UserRole[] | null, route: string): boolean => {
  if (!userRoles || userRoles.length === 0) return PUBLIC_ROUTES.includes(route);

  // Super admin has access to everything
  if (userRoles.includes(USER_ROLES.SUPER_ADMIN)) return true;

  // Check if any of the user's roles has permission for this route
  return userRoles.some(role => {
    const permissions = ROLE_PERMISSIONS[role] || [];

    // Exact match
    if (permissions.includes(route)) return true;

    // Dynamic route match (e.g., /appointments/:id)
    return permissions.some(p => {
      if (p.includes(':')) {
        const pattern = p.split('/:')[0];
        return route.startsWith(pattern + '/');
      }
      return false;
    });
  });
};

// Check if user has a specific role
export const hasRole = (userRoles: UserRole[] | null, role: UserRole): boolean => {
  if (!userRoles) return false;
  return userRoles.includes(role);
};

// Check if user has any of the specified roles
export const hasAnyRole = (userRoles: UserRole[] | null, roles: UserRole[]): boolean => {
  if (!userRoles) return false;
  return roles.some(role => userRoles.includes(role));
};

// Get the appropriate landing page based on user's primary role.
// Single source of truth: ROLE_PRIORITY (selection order) + ROLE_META
// (destination) in src/config/roleConfig.ts — never hardcode destinations
// here, or they drift from the taxonomy (super_admin once landed on
// /admin-dashboard while ROLE_META said /super-admin-dashboard).
export const getRoleLandingPage = (userRoles: UserRole[] | null): string => {
  if (!userRoles || userRoles.length === 0) return '/auth';

  // Priority order comes from the taxonomy, not from this file.
  for (const role of ROLE_PRIORITY) {
    if (userRoles.includes(role)) {
      return ROLE_META[role].landingPage;
    }
  }

  // Fallback: any taxonomy role not covered by the priority list.
  for (const role of userRoles) {
    const meta = ROLE_META[role];
    if (meta) return meta.landingPage;
  }

  return '/home';
};

// Get navigation items based on user's roles (supports multiple roles)
export const getRoleNavigation = (userRoles: UserRole[] | null) => {
  // Derived from the taxonomy — never a hardcoded list, so new roles are
  // automatically included in base navigation.
  const allRoles = Object.values(USER_ROLES);
  const baseNavigation = [
    { path: '/profile', label: 'Profile', icon: 'User', roles: allRoles },
    { path: '/settings', label: 'Settings', icon: 'Settings', roles: allRoles }
  ];

  const allNavigationItems = [
    // ── Patient-only routes ──
    { path: '/symptoms', label: 'Symptoms', icon: 'Heart', roles: ['patient', 'super_admin'] },
    { path: '/healthcare-professionals', label: 'Find Providers', icon: 'Search', roles: ['patient', 'super_admin'] },
    { path: '/connections', label: 'My Providers', icon: 'Users', roles: ['patient', 'super_admin'] },
    { path: '/marketplace-users', label: 'Healthcare Marketplace', icon: 'ShoppingCart', roles: ['patient', 'super_admin'] },
    { path: '/health-dashboard', label: 'Health Dashboard', icon: 'LayoutDashboard', roles: ['patient', 'super_admin'] },

    // ── Shared patient + provider routes ──
    // (clinical/allied/community cadres included via spread groups below)
    { path: '/appointments', label: 'Appointments', icon: 'Calendar', roles: ['patient', 'health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'dental_therapist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'radiographer', 'physiotherapist', 'occupational_therapist', 'nutritionist', 'optometrist', 'optician', 'psychologist', 'environmental_health_officer', 'community_health_worker', 'traditional_practitioner', 'institution_admin', 'institution_staff', 'medical_records_officer', 'super_admin'] },
    { path: '/chat', label: 'Messages', icon: 'MessageCircle', roles: ['patient', 'health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'psychologist', 'community_health_worker', 'admin', 'institution_admin', 'institution_staff', 'medical_records_officer', 'super_admin'] },
    { path: '/prescriptions', label: 'Prescriptions', icon: 'Pill', roles: ['patient', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'pharmacy', 'pharmacist', 'pharmacy_technologist', 'super_admin'] },
    { path: '/map', label: 'Map', icon: 'MapPin', roles: ['patient', 'health_personnel', 'doctor', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'community_health_worker', 'environmental_health_officer', 'pharmacy', 'pharmacist', 'wholesale_pharmacy', 'lab', 'lab_technician', 'admin', 'super_admin'] },
    { path: '/wallet', label: 'Wallet', icon: 'Wallet', roles: ['patient', 'health_personnel', 'doctor', 'nurse', 'registered_nurse', 'radiologist', 'pharmacy', 'pharmacist', 'wholesale_pharmacy', 'lab', 'lab_technician', 'super_admin'] },
    { path: '/my-deliveries', label: 'My Deliveries', icon: 'Package', roles: ['patient', 'super_admin'] },
    { path: '/emergency', label: 'Emergency', icon: 'AlertTriangle', roles: ['patient', 'health_personnel', 'doctor', 'nurse', 'registered_nurse', 'midwife', 'clinical_officer', 'community_health_worker', 'super_admin'] },
    { path: '/medical-records', label: 'Medical Records', icon: 'FileText', roles: ['patient', 'health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'radiographer', 'lab_technician', 'medical_records_officer', 'super_admin'] },
    { path: '/video-consultations', label: 'Video Consultations', icon: 'Video', roles: ['patient', 'health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'psychologist', 'nutritionist', 'physiotherapist', 'super_admin'] },
    { path: '/medications', label: 'Medications', icon: 'Pill', roles: ['patient', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'doctor', 'clinical_officer', 'pharmacy', 'pharmacist', 'pharmacy_technologist', 'wholesale_pharmacy', 'super_admin'] },

    // ── AI & advanced (clinical roles only) ──
    { path: '/ai-diagnostics', label: 'AI Diagnostics', icon: 'Brain', roles: ['health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'radiologist', 'radiographer', 'admin', 'super_admin'] },
    { path: '/health-analytics', label: 'Health Analytics', icon: 'BarChart3', roles: ['patient', 'health_personnel', 'doctor', 'specialist', 'nurse', 'registered_nurse', 'midwife', 'clinical_officer', 'physiotherapist', 'admin', 'super_admin'] },
    { path: '/iot-monitoring', label: 'IoT Monitoring', icon: 'Activity', roles: ['patient', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'physiotherapist', 'admin', 'super_admin'] },
    { path: '/emergency-response', label: 'Emergency Response', icon: 'AlertTriangle', roles: ['patient', 'health_personnel', 'doctor', 'nurse', 'registered_nurse', 'clinical_officer', 'admin', 'super_admin'] },

    // ── Provider routes (all consultable cadres + legacy catch-all) ──
    { path: '/provider-dashboard', label: 'Dashboard', icon: 'LayoutDashboard', roles: ['health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'dental_therapist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'radiographer', 'physiotherapist', 'occupational_therapist', 'nutritionist', 'optometrist', 'optician', 'psychologist', 'environmental_health_officer', 'community_health_worker', 'traditional_practitioner', 'super_admin'] },
    { path: '/provider-portal', label: 'Provider Portal', icon: 'Building2', roles: ['health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'nurse', 'registered_nurse', 'midwife', 'super_admin'] },
    { path: '/provider-calendar', label: 'Schedule', icon: 'Calendar', roles: ['health_personnel', 'doctor', 'specialist', 'medical_licentiate', 'clinical_officer', 'dentist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife', 'radiologist', 'super_admin'] },

    // ── Pharmacy routes (retail, wholesale, professionals) ──
    { path: '/pharmacy-portal', label: 'Pharmacy Portal', icon: 'Building2', roles: ['pharmacy', 'wholesale_pharmacy', 'pharmacist', 'pharmacy_technologist', 'institution_admin', 'super_admin'] },
    { path: '/pharmacy-management', label: 'Pharmacy Management', icon: 'Pill', roles: ['pharmacy', 'wholesale_pharmacy', 'pharmacist', 'pharmacy_technologist', 'institution_admin', 'super_admin'] },
    { path: '/pharmacy-inventory', label: 'Inventory', icon: 'Package', roles: ['pharmacy', 'wholesale_pharmacy', 'pharmacist', 'pharmacy_technologist', 'institution_admin', 'institution_staff', 'super_admin'] },

    // ── Lab routes (lab/lab_technician) ──
    { path: '/lab-management', label: 'Lab Management', icon: 'FlaskConical', roles: ['lab', 'lab_technician', 'pathologist', 'phlebotomist', 'institution_admin', 'admin', 'super_admin'] },

    // ── Hospital/Clinic/Nursing Home routes ──
    { path: '/hospital-management', label: 'Hospital Management', icon: 'Building', roles: ['admin', 'institution_admin', 'institution_staff', 'super_admin'] },

    // ── Staff role dashboards (dedicated per-role UX) ──
    { path: '/staff-dashboard', label: 'Dashboard', icon: 'LayoutDashboard', roles: ['receptionist', 'billing_staff', 'hr_manager', 'cxo', 'support', 'ambulance_staff', 'triage_staff', 'ot_staff', 'maintenance_manager', 'inventory_manager', 'super_admin'] },

    // ── General Institution routes ──
    { path: '/institution-dashboard', label: 'Institution Dashboard', icon: 'LayoutDashboard', roles: ['institution_admin', 'institution_staff', 'medical_records_officer', 'cxo', 'receptionist', 'hr_manager', 'billing_staff', 'triage_staff', 'ot_staff', 'maintenance_manager', 'inventory_manager', 'ambulance_staff', 'super_admin'] },
    { path: '/institution/personnel', label: 'Personnel', icon: 'Users', roles: ['institution_admin', 'institution_staff', 'hr_manager', 'super_admin'] },
    { path: '/institution/patients', label: 'Patients', icon: 'Users', roles: ['institution_admin', 'institution_staff', 'super_admin'] },
    { path: '/institution/reports', label: 'Reports', icon: 'BarChart', roles: ['institution_admin', 'institution_staff', 'cxo', 'billing_staff', 'super_admin'] },
    { path: '/institution/appointments', label: 'Appointments', icon: 'Calendar', roles: ['institution_admin', 'institution_staff', 'receptionist', 'triage_staff', 'super_admin'] },
    { path: '/institution/settings', label: 'Settings', icon: 'Settings', roles: ['institution_admin', 'super_admin'] },

    // ── Admin routes ──
    { path: '/admin-dashboard', label: 'Admin Dashboard', icon: 'LayoutDashboard', roles: ['admin', 'support', 'super_admin'] },
    { path: '/super-admin-dashboard', label: 'Super Admin', icon: 'Shield', roles: ['super_admin'] },
    { path: '/create-admin', label: 'Create Admin', icon: 'UserPlus', roles: ['super_admin'] },
    { path: '/pharmacy-management', label: 'Pharmacy Management', icon: 'Pill', roles: ['admin', 'pharmacy', 'pharmacist', 'super_admin'] },

    ...baseNavigation
  ];

  if (!userRoles || userRoles.length === 0) {
    return baseNavigation;
  }

  // Super admin gets everything
  if (userRoles.includes(USER_ROLES.SUPER_ADMIN)) {
    return allNavigationItems;
  }

  // Filter navigation items based on user's roles
  return allNavigationItems.filter(item =>
    item.roles.some(role => userRoles.includes(role as UserRole))
  );
};
