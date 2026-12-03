
import { Home, Search, Calendar, MessageSquare, Heart, Users, ShoppingCart, Pill, AlertTriangle, User, Wallet, Brain, Shield, Activity, Settings, Building2, Stethoscope, Package, Headphones, Scissors, Droplets, Banknote, Wrench, Truck, Microscope, BarChart3, ClipboardList, Navigation, HeartPulse, TrendingUp } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useDeviceType } from "@/hooks/use-device-type";
import { useAuth } from "@/context/AuthContext";
import { useUserRoles } from "@/context/UserRolesContext";
import { useInstitutionAffiliation } from "@/hooks/useInstitutionAffiliation";
import { hasRoutePermission } from "@/utils/rolePermissions";
import { PRESCRIBING_ROLES, ALL_CLINICIAN_ROLES } from "@/config/roleConfig";
import { useMemo } from "react";
import { BottomNavItem } from "@/components/navigation/BottomNavItem";
import { BottomNavMenu } from "@/components/navigation/BottomNavMenu";

export function BottomNav() {
  const location = useLocation();
  const { isDesktop } = useDeviceType();
  const { isAuthenticated, user } = useAuth();
  const { availableRoles, isHealthPersonnel, isAdmin } = useUserRoles();
  // Only the five legal prescribing professions get prescription-write links.
  const canPrescribe = availableRoles.some((r) => (PRESCRIBING_ROLES as readonly string[]).includes(r));
  const { isInstitutionAffiliated } = useInstitutionAffiliation();

  const navItems = useMemo(() => {
    // Support role
    if (availableRoles.includes('support')) {
      return [
        { to: "/admin-dashboard", label: "Support", icon: <Headphones className="h-5 w-5" />, active: location.pathname === "/admin-dashboard", description: "Support dashboard" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Live support chat" },
        { to: "/search", label: "Lookup", icon: <Search className="h-5 w-5" />, active: location.pathname === "/search", description: "User lookup" },
        { to: "/settings", label: "Settings", icon: <Settings className="h-5 w-5" />, active: location.pathname === "/settings", description: "Settings" },
      ];
    }

    // CXO / Executive
    if (availableRoles.includes('cxo')) {
      return [
        { to: "/institution-dashboard", label: "Overview", icon: <BarChart3 className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Executive overview" },
        { to: "/institution/reports", label: "Reports", icon: <Activity className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "MIS reports" },
        { to: "/wallet", label: "Finance", icon: <Banknote className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Financial overview" },
        { to: "/hospital-management", label: "Ops", icon: <Building2 className="h-5 w-5" />, active: location.pathname === "/hospital-management", description: "Operations" },
      ];
    }

    // Receptionist
    if (availableRoles.includes('receptionist')) {
      return [
        { to: "/institution-dashboard", label: "Front Desk", icon: <ClipboardList className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Front office" },
        { to: "/appointments", label: "Appointments", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Schedule" },
        { to: "/institution/patients", label: "Check-In", icon: <Users className="h-5 w-5" />, active: location.pathname === "/institution/patients", description: "Patient check-in" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Messages" },
      ];
    }

    // HR Manager
    if (availableRoles.includes('hr_manager')) {
      return [
        { to: "/institution-dashboard", label: "HR", icon: <Users className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "HR dashboard" },
        { to: "/institution/personnel", label: "Staff", icon: <Users className="h-5 w-5" />, active: location.pathname === "/institution/personnel", description: "Staff management" },
        { to: "/institution/reports", label: "Attendance", icon: <ClipboardList className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "Attendance" },
        { to: "/wallet", label: "Payroll", icon: <Banknote className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Payroll" },
      ];
    }

    // OT Staff
    if (availableRoles.includes('ot_staff')) {
      return [
        { to: "/institution-dashboard", label: "OT", icon: <Scissors className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Operation theatre" },
        { to: "/appointments", label: "Schedule", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Surgery schedule" },
        { to: "/medical-records", label: "Records", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Patient records" },
        { to: "/emergency", label: "Emergency", icon: <AlertTriangle className="h-5 w-5" />, active: location.pathname === "/emergency", description: "Emergency OT" },
      ];
    }

    // Triage Staff
    if (availableRoles.includes('triage_staff')) {
      return [
        { to: "/institution-dashboard", label: "Triage", icon: <AlertTriangle className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Triage queue" },
        { to: "/appointments", label: "Queue", icon: <Users className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Patient queue" },
        { to: "/medical-records", label: "Vitals", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Vital signs" },
        { to: "/emergency", label: "Emergency", icon: <AlertTriangle className="h-5 w-5" />, active: location.pathname === "/emergency", description: "Emergency cases" },
      ];
    }

    // Billing Staff
    if (availableRoles.includes('billing_staff')) {
      return [
        { to: "/institution-dashboard", label: "Billing", icon: <Banknote className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Billing dashboard" },
        { to: "/wallet", label: "Invoices", icon: <Wallet className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Invoices & payments" },
        { to: "/institution/reports", label: "Reports", icon: <BarChart3 className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "Financial reports" },
        { to: "/institution/patients", label: "Accounts", icon: <Users className="h-5 w-5" />, active: location.pathname === "/institution/patients", description: "Patient accounts" },
      ];
    }

    // Inventory Manager
    if (availableRoles.includes('inventory_manager')) {
      return [
        { to: "/institution-dashboard", label: "Inventory", icon: <Package className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Inventory dashboard" },
        { to: "/pharmacy-inventory", label: "Stock", icon: <Pill className="h-5 w-5" />, active: location.pathname === "/pharmacy-inventory", description: "Stock management" },
        { to: "/medications", label: "Supplies", icon: <ClipboardList className="h-5 w-5" />, active: location.pathname === "/medications", description: "Medical supplies" },
        { to: "/institution/reports", label: "Reports", icon: <BarChart3 className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "Usage reports" },
      ];
    }

    // Maintenance Manager
    if (availableRoles.includes('maintenance_manager')) {
      return [
        { to: "/institution-dashboard", label: "Maintenance", icon: <Wrench className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Maintenance" },
        { to: "/institution/devices", label: "Assets", icon: <Settings className="h-5 w-5" />, active: location.pathname === "/institution/devices", description: "Asset management" },
        { to: "/institution/reports", label: "Work Orders", icon: <ClipboardList className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "Work orders" },
        { to: "/institution/settings", label: "Contracts", icon: <Building2 className="h-5 w-5" />, active: location.pathname === "/institution/settings", description: "Vendor contracts" },
      ];
    }

    // Ambulance Staff
    if (availableRoles.includes('ambulance_staff')) {
      return [
        { to: "/institution-dashboard", label: "Dispatch", icon: <Truck className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Ambulance dispatch" },
        { to: "/emergency", label: "Emergency", icon: <AlertTriangle className="h-5 w-5" />, active: location.pathname === "/emergency", description: "Active emergencies" },
        { to: "/map", label: "Navigate", icon: <Navigation className="h-5 w-5" />, active: location.pathname === "/map", description: "Route navigation" },
        { to: "/chat", label: "Radio", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Dispatch comms" },
      ];
    }

    // Phlebotomist
    if (availableRoles.includes('phlebotomist')) {
      return [
        { to: "/lab-management", label: "Samples", icon: <Droplets className="h-5 w-5" />, active: location.pathname === "/lab-management", description: "Sample queue" },
        { to: "/map", label: "Route", icon: <Navigation className="h-5 w-5" />, active: location.pathname === "/map", description: "Home collections" },
        { to: "/medical-records", label: "Status", icon: <ClipboardList className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Sample status" },
        { to: "/connections", label: "Patients", icon: <Users className="h-5 w-5" />, active: location.pathname === "/connections", description: "Patient lookup" },
      ];
    }

    // Pathologist
    if (availableRoles.includes('pathologist')) {
      return [
        { to: "/lab-management", label: "Lab", icon: <Microscope className="h-5 w-5" />, active: location.pathname === "/lab-management", description: "Lab oversight" },
        { to: "/medical-records", label: "Reports", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Diagnostic reports" },
        { to: "/ai-diagnostics", label: "AI", icon: <Brain className="h-5 w-5" />, active: location.pathname === "/ai-diagnostics", description: "AI pathology" },
        { to: "/connections", label: "Doctors", icon: <Users className="h-5 w-5" />, active: location.pathname === "/connections", description: "Referring doctors" },
      ];
    }

    // Specialist (Dialysis/IVF)
    if (availableRoles.includes('specialist')) {
      return [
        { to: "/provider-dashboard", label: "Dashboard", icon: <Stethoscope className="h-5 w-5" />, active: location.pathname === "/provider-dashboard", description: "Specialist dashboard" },
        { to: "/appointments", label: "Sessions", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Treatment sessions" },
        { to: "/medical-records", label: "Records", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Patient records" },
        { to: "/ai-diagnostics", label: "AI", icon: <Brain className="h-5 w-5" />, active: location.pathname === "/ai-diagnostics", description: "Clinical AI" },
      ];
    }

    // Community & public-health field roles (EHO / CHW / traditional)
    if (availableRoles.some(r => ['environmental_health_officer', 'community_health_worker', 'traditional_practitioner'].includes(r))) {
      return [
        { to: "/provider-dashboard", label: "Field", icon: <Stethoscope className="h-5 w-5" />, active: location.pathname === "/provider-dashboard", description: "Field dashboard" },
        { to: "/appointments", label: "Visits", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Household & field visits" },
        { to: "/connections", label: "Community", icon: <Users className="h-5 w-5" />, active: location.pathname === "/connections", description: "Households & patients" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Care coordination" },
      ];
    }

    // Solo Nurse / Midwife (NMCZ cadres)
    if (availableRoles.some(r => ['nurse', 'registered_nurse', 'enrolled_nurse', 'midwife'].includes(r)) && !availableRoles.some(r => ['institution_admin', 'institution_staff'].includes(r))) {
      return [
        { to: "/provider-dashboard", label: "Dashboard", icon: <Stethoscope className="h-5 w-5" />, active: location.pathname === "/provider-dashboard", description: "Nurse dashboard" },
        { to: "/appointments", label: "Visits", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Patient visits & home calls" },
        { to: "/medical-records", label: "Care", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Patient care & vitals" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Patient & doctor messages" },
      ];
    }

    // Pharmacy (retail, wholesale, professionals)
    if (availableRoles.some(r => ['pharmacy', 'wholesale_pharmacy', 'pharmacist', 'pharmacy_technologist'].includes(r))) {
      if (availableRoles.includes('wholesale_pharmacy')) {
        return [
          { to: "/pharmacy-portal", label: "Portal", icon: <Package className="h-5 w-5" />, active: location.pathname === "/pharmacy-portal", description: "Distribution portal" },
          { to: "/pharmacy-inventory", label: "Stock", icon: <Pill className="h-5 w-5" />, active: location.pathname === "/pharmacy-inventory", description: "Warehouse stock" },
          { to: "/marketplace", label: "Supply", icon: <ShoppingCart className="h-5 w-5" />, active: location.pathname === "/marketplace", description: "B2B supply orders" },
          { to: "/wallet", label: "Revenue", icon: <Wallet className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Revenue & payouts" },
        ];
      }
      return [
        { to: "/pharmacy-portal", label: "Portal", icon: <Package className="h-5 w-5" />, active: location.pathname === "/pharmacy-portal", description: "Pharmacy portal" },
        { to: "/pharmacy-inventory", label: "Inventory", icon: <Pill className="h-5 w-5" />, active: location.pathname === "/pharmacy-inventory", description: "Manage inventory" },
        { to: "/prescriptions", label: "Rx", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/prescriptions", description: "Prescriptions" },
        { to: "/marketplace", label: "Market", icon: <ShoppingCart className="h-5 w-5" />, active: location.pathname === "/marketplace", description: "Marketplace" },
      ];
    }
    // Lab (facility, technicians, pathologists, phlebotomists)
    if (availableRoles.some(r => ['lab', 'lab_technician', 'pathologist', 'phlebotomist'].includes(r))) {
      return [
        { to: "/lab-management", label: "Lab", icon: <Activity className="h-5 w-5" />, active: location.pathname === "/lab-management", description: "Lab management" },
        { to: "/medical-records", label: "Records", icon: <Heart className="h-5 w-5" />, active: location.pathname === "/medical-records", description: "Medical records" },
        { to: "/search", label: "Search", icon: <Search className="h-5 w-5" />, active: location.pathname === "/search", description: "Search" },
        { to: "/profile", label: "Profile", icon: <User className="h-5 w-5" />, active: location.pathname === "/profile", description: "Profile" },
      ];
    }
    // Doctor / Health Personnel / Radiologist
    if (isHealthPersonnel || availableRoles.some(r => (ALL_CLINICIAN_ROLES as readonly string[]).includes(r))) {
      return [
        { to: "/provider-dashboard", label: "Dashboard", icon: <Stethoscope className="h-5 w-5" />, active: location.pathname === "/provider-dashboard", description: "Provider dashboard" },
        { to: "/appointments", label: "Appointments", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/appointments", description: "Patient appointments" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Patient messages" },
        { to: "/ai-diagnostics", label: "AI", icon: <Brain className="h-5 w-5" />, active: location.pathname === "/ai-diagnostics", description: "AI clinical assistant" },
      ];
    }


    // Admin
    if (isAdmin) {
      return [
        { to: "/admin-dashboard", label: "Admin", icon: <Shield className="h-5 w-5" />, active: location.pathname === "/admin-dashboard" && !location.search.includes("tab=providers"), description: "Admin dashboard" },
        { to: "/admin-dashboard?tab=providers", label: "Apps", icon: <Users className="h-5 w-5" />, active: location.pathname === "/admin-dashboard" && location.search.includes("tab=providers"), description: "Applications" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Messages" },
        { to: "/settings", label: "Settings", icon: <Settings className="h-5 w-5" />, active: location.pathname === "/settings", description: "Settings" },
      ];
    }

    // Institution admin/staff (+ medical records officers)
    if (availableRoles.some(r => ['institution_admin', 'institution_staff', 'medical_records_officer'].includes(r))) {
      return [
        { to: "/institution-dashboard", label: "Dashboard", icon: <Building2 className="h-5 w-5" />, active: location.pathname === "/institution-dashboard", description: "Institution dashboard" },
        { to: "/institution/appointments", label: "Appointments", icon: <Calendar className="h-5 w-5" />, active: location.pathname === "/institution/appointments", description: "Appointments" },
        { to: "/institution/patients", label: "Patients", icon: <Users className="h-5 w-5" />, active: location.pathname === "/institution/patients", description: "Patients" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Messages" },
      ];
    }


    // Finance Manager (facility operations)
    if (availableRoles.includes('finance_manager')) {
      return [
        { to: "/staff-dashboard", label: "Dashboard", icon: <BarChart3 className="h-5 w-5" />, active: location.pathname === "/staff-dashboard", description: "Finance dashboard" },
        { to: "/enterprise-accounting", label: "Accounting", icon: <Banknote className="h-5 w-5" />, active: location.pathname === "/enterprise-accounting", description: "Enterprise accounting" },
        { to: "/institution/reports", label: "Reports", icon: <TrendingUp className="h-5 w-5" />, active: location.pathname === "/institution/reports", description: "Financial reports" },
        { to: "/wallet", label: "Wallet", icon: <Wallet className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Finances & payouts" },
      ];
    }

    // Courier
    if (availableRoles.includes('courier')) {
      return [
        { to: "/courier-deliveries", label: "Deliveries", icon: <Package className="h-5 w-5" />, active: location.pathname === "/courier-deliveries", description: "My deliveries" },
        { to: "/map", label: "Map", icon: <Search className="h-5 w-5" />, active: location.pathname === "/map", description: "Delivery map" },
        { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Messages" },
        { to: "/wallet", label: "Wallet", icon: <Wallet className="h-5 w-5" />, active: location.pathname === "/wallet", description: "Earnings & payouts" },
      ];
    }

    // Default: Patient
    return [
      { to: "/home", label: "Home", icon: <Home className="h-5 w-5" />, active: location.pathname === "/home" || location.pathname === "/", description: "Dashboard and overview" },
      { to: "/search", label: "Find", icon: <Search className="h-5 w-5" />, active: location.pathname === "/search", description: "Find doctors and clinics" },
      { to: "/symptoms", label: "Symptoms", icon: <HeartPulse className="h-5 w-5" />, active: location.pathname === "/symptoms", description: "Track symptoms and health" },
      { to: "/chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" />, active: location.pathname === "/chat", description: "Chat with providers" },
    ];
  // location.search is a dep: the admin "Apps" active state reads it, and
  // without it the highlight goes stale when switching dashboard tabs.
  }, [location.pathname, location.search, isHealthPersonnel, isAdmin, availableRoles]);

  const menuItems = useMemo(() => {
    // Support menu
    if (availableRoles.includes('support')) {
      return [
        { to: "/admin-dashboard?tab=providers", label: "Applications", description: "Review provider applications", icon: <Users className="h-5 w-5" /> },
        { to: "/appointments", label: "Appointments", description: "View appointments for support", icon: <Calendar className="h-5 w-5" /> },
        { to: "/medical-records", label: "Patient Records", description: "View patient records", icon: <Heart className="h-5 w-5" /> },
        { to: "/profile", label: "Profile", description: "Support profile", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }

    // Solo Nurse / Midwife (NMCZ cadres)
    if (availableRoles.some(r => ['nurse', 'registered_nurse', 'enrolled_nurse', 'midwife'].includes(r)) && !availableRoles.some(r => ['institution_admin', 'institution_staff'].includes(r))) {
      return [
        { to: "/provider-calendar", label: "My Schedule", description: "View & manage schedule", icon: <Calendar className="h-5 w-5" /> },
        { to: "/medications", label: "Medication Admin", description: "Track medication rounds", icon: <Pill className="h-5 w-5" /> },
        { to: "/connections", label: "My Patients", description: "Connected patients", icon: <Users className="h-5 w-5" /> },
        ...(!isInstitutionAffiliated ? [{ to: "/wallet", label: "Earnings", description: "Revenue and payouts", icon: <Wallet className="h-5 w-5" /> }] : []),
        { to: "/emergency", label: "Emergency", description: "Emergency protocols", icon: <AlertTriangle className="h-5 w-5 text-red-600" /> },
        { to: "/profile", label: "Profile", description: "Nursing credentials", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }

    // Community & public-health field roles
    if (availableRoles.some(r => ['environmental_health_officer', 'community_health_worker', 'traditional_practitioner'].includes(r))) {
      return [
        { to: "/appointments", label: "Field Visits", description: "Household & field visit schedule", icon: <Calendar className="h-5 w-5" /> },
        { to: "/connections", label: "My Community", description: "Households & patients", icon: <Users className="h-5 w-5" /> },
        { to: "/medical-records", label: "Field Records", description: "Screening & visit records", icon: <Heart className="h-5 w-5" /> },
        { to: "/map", label: "Catchment Map", description: "Facilities & households nearby", icon: <Search className="h-5 w-5" /> },
        { to: "/emergency", label: "Emergency", description: "Emergency protocols", icon: <AlertTriangle className="h-5 w-5 text-red-600" /> },
        { to: "/profile", label: "Profile", description: "Professional profile", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }

    // Pharmacy (retail, wholesale, professionals)
    if (availableRoles.some(r => ['pharmacy', 'wholesale_pharmacy', 'pharmacist', 'pharmacy_technologist'].includes(r))) {
      return [
        { to: "/pharmacy-management", label: "Pharmacy Management", description: "Manage pharmacy operations", icon: <ShoppingCart className="h-5 w-5" /> },
        { to: "/institution/personnel", label: "Staff", description: "Invite and manage staff", icon: <Users className="h-5 w-5" /> },
        ...(!isInstitutionAffiliated ? [{ to: "/wallet", label: "Revenue", description: "Track sales and revenue", icon: <Wallet className="h-5 w-5" /> }] : []),
        { to: "/profile", label: "Pharmacy Profile", description: "Business information", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Pharmacy preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }
    // Lab (facility, technicians, pathologists, phlebotomists)
    if (availableRoles.some(r => ['lab', 'lab_technician', 'pathologist', 'phlebotomist'].includes(r))) {
      return [
        { to: "/connections", label: "Patients", description: "Patient lookup", icon: <Users className="h-5 w-5" /> },
        ...(!isInstitutionAffiliated ? [{ to: "/wallet", label: "Revenue", description: "Lab revenue", icon: <Wallet className="h-5 w-5" /> }] : []),
        { to: "/settings", label: "Settings", description: "Lab settings", icon: <Settings className="h-5 w-5" /> },
      ];
    }
    // Doctor / Health Personnel / Radiologist
    if (isHealthPersonnel || availableRoles.some(r => (ALL_CLINICIAN_ROLES as readonly string[]).includes(r))) {
      return [
        { to: "/provider-calendar", label: "Schedule Calendar", description: "View and manage your schedule", icon: <Calendar className="h-5 w-5" /> },
        { to: "/medical-records", label: "Patient Records", description: "Access patient medical records", icon: <Heart className="h-5 w-5" /> },
        ...(canPrescribe ? [{ to: "/prescriptions", label: "Write Prescriptions", description: "Create and manage prescriptions", icon: <Pill className="h-5 w-5" /> }] : []),
        { to: "/connections", label: "My Patients", description: "Your connected patients", icon: <Users className="h-5 w-5" /> },
        ...(!isInstitutionAffiliated ? [{ to: "/wallet", label: "Earnings", description: "View your earnings and payouts", icon: <Wallet className="h-5 w-5" /> }] : []),
        { to: "/emergency", label: "Emergency Protocols", description: "Emergency response tools", icon: <AlertTriangle className="h-5 w-5 text-red-600" /> },
        { to: "/profile", label: "Professional Profile", description: "Credentials and specializations", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Practice preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }


    // Admin
    if (isAdmin) {
      const adminItems = [
        { to: "/hospital-management", label: "Hospital Management", description: "Manage hospital operations", icon: <Activity className="h-5 w-5" /> },
        { to: "/pharmacy-management", label: "Pharmacy Management", description: "Manage pharmacy operations", icon: <ShoppingCart className="h-5 w-5" /> },
        { to: "/lab-management", label: "Lab Management", description: "Manage lab operations", icon: <Activity className="h-5 w-5" /> },
        { to: "/wallet", label: "Admin Wallet", description: "Platform finances", icon: <Wallet className="h-5 w-5" /> },
        { to: "/profile", label: "Profile", description: "Admin profile", icon: <User className="h-5 w-5" /> },
      ];

      return availableRoles.includes('super_admin')
        ? [...adminItems,
            // Discoverable entry to the superadmin console (also their login
            // landing page). Plain admins never see it.
            { to: "/super-admin-dashboard", label: "Super Admin", description: "Super admin console", icon: <Shield className="h-5 w-5" /> },
            { to: "/role-management", label: "Role Management", description: "Manage user roles", icon: <Shield className="h-5 w-5" /> }]
        : adminItems;
    }

    // Institution
    if (availableRoles.some(r => ['institution_admin', 'institution_staff'].includes(r))) {
      return [
        { to: "/hospital-management", label: "Facility Management", description: "Manage facility operations", icon: <Building2 className="h-5 w-5" /> },
        { to: "/institution/personnel", label: "Staff", description: "Manage staff", icon: <Users className="h-5 w-5" /> },
        { to: "/institution/reports", label: "Reports", description: "Analytics and reports", icon: <Activity className="h-5 w-5" /> },
        { to: "/wallet", label: "Finances", description: "Institution finances", icon: <Wallet className="h-5 w-5" /> },
        { to: "/institution/settings", label: "Settings", description: "Institution settings", icon: <Settings className="h-5 w-5" /> },
        { to: "/profile", label: "Profile", description: "Institution profile", icon: <User className="h-5 w-5" /> },
      ];
    }


    // Finance Manager
    if (availableRoles.includes('finance_manager')) {
      return [
        { to: "/enterprise-accounting", label: "Accounting", description: "Enterprise accounts & ledgers", icon: <Banknote className="h-5 w-5" /> },
        { to: "/institution/reports", label: "Financial Reports", description: "Revenue & financial analytics", icon: <TrendingUp className="h-5 w-5" /> },
        { to: "/wallet", label: "Finances", description: "Institution finances", icon: <Wallet className="h-5 w-5" /> },
        { to: "/profile", label: "Profile", description: "Finance profile", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }

    // Courier
    if (availableRoles.includes('courier')) {
      return [
        { to: "/courier-deliveries", label: "My Deliveries", description: "Assigned delivery orders", icon: <Package className="h-5 w-5" /> },
        { to: "/map", label: "Delivery Map", description: "Pickup & drop-off locations", icon: <Search className="h-5 w-5" /> },
        { to: "/wallet", label: "Earnings", description: "Delivery earnings", icon: <Wallet className="h-5 w-5" /> },
        { to: "/profile", label: "Profile", description: "Courier profile", icon: <User className="h-5 w-5" /> },
        { to: "/settings", label: "Settings", description: "Preferences", icon: <Settings className="h-5 w-5" /> },
      ];
    }

    // Default: Patient
    return [
      { to: "/appointments", label: "My Appointments", description: "View and manage your appointments", icon: <Calendar className="h-5 w-5" /> },
      { to: "/appointment-reminders", label: "Appointment Reminders", description: "Reminder preferences and calendar exports", icon: <Calendar className="h-5 w-5" /> },
      { to: "/waitlist", label: "Waitlist", description: "Your waitlist requests", icon: <ClipboardList className="h-5 w-5" /> },
      { to: "/insurance-cards", label: "Insurance Cards", description: "Upload and manage insurance cards", icon: <Shield className="h-5 w-5" /> },
      { to: "/emergency", label: "Emergency Help", description: "Emergency services and contacts", icon: <AlertTriangle className="h-5 w-5 text-red-600" /> },
      { to: "/marketplace", label: "Buy Medicine", description: "Order medications from pharmacies", icon: <Pill className="h-5 w-5" /> },
      { to: "/prescriptions", label: "Prescriptions", description: "View and manage your medications", icon: <Heart className="h-5 w-5" /> },
      { to: "/connections", label: "My Providers", description: "Your healthcare provider network", icon: <Users className="h-5 w-5" /> },
      { to: "/wallet", label: "Wallet", description: "Manage your payments", icon: <Wallet className="h-5 w-5" /> },
      { to: "/medical-records", label: "Medical Records", description: "View your health records", icon: <Heart className="h-5 w-5" /> },
      { to: "/profile", label: "My Profile", description: "Personal information and settings", icon: <User className="h-5 w-5" /> },
      { to: "/settings", label: "Settings", description: "App settings and preferences", icon: <Settings className="h-5 w-5" /> },
    ];
  }, [isHealthPersonnel, isAdmin, availableRoles, isInstitutionAffiliated]);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => hasRoutePermission(availableRoles, item.to));
  }, [menuItems, availableRoles]);

  // Never render a primary tab the user may not open — roles and route
  // permissions evolve independently, so filter here as a safety net.
  const filteredNavItems = useMemo(() => {
    return navItems.filter(item => hasRoutePermission(availableRoles, item.to));
  }, [navItems, availableRoles]);

  if (!isAuthenticated || isDesktop) {
    return null;
  }

  return (
    // In-flow since round 2 (2026-12-03): MobileLayout renders this
    // inside the bottom-chrome block below <main>, so the bar occupies
    // layout space and can never cover page content. It used to be
    // position:fixed over the viewport bottom, which hid whatever
    // scrolled beneath it (CEO phone reports 2026-11-11 / 2026-12-03).
    <div className="relative safe-area-pb pointer-events-none">
      <div className="relative mx-auto mb-3 px-4 max-w-md pointer-events-auto">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-pill-nav border border-border rounded-pill px-2 py-1.5 flex items-center justify-evenly">
          {filteredNavItems.map((item, index) => (
            <BottomNavItem key={index} {...item} />
          ))}
          <BottomNavMenu user={user} menuItems={filteredMenuItems} />
        </div>
      </div>
    </div>
  );
}
