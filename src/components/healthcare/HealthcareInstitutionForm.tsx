import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Upload, X, CheckCircle, AlertCircle, Building2, FileText, DollarSign, Clock, Stethoscope, Info } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { SpecialtySelector } from "./SpecialtySelector";
import { saveInstitutionSpecialties } from "@/hooks/useClinicSpecialties";
import { REGULATORY_REQUIREMENTS, getCountryRequirements, validateDocumentUpload, type DocumentRequirement } from "@/config/regulatoryRequirements";
import { INSTITUTION_TYPE_OPTIONS, type InstitutionTypeOption } from "@/config/facilityProfiles";
import { provisionInstitutionWorkspace } from "@/services/institutionProvisioning";
import { authRedirectUrl, currentReturnTo } from "@/utils/pendingAction";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import { splitInstitutionFinance, upsertInstitutionFinance } from "@/lib/institutionFinance";
import { readApplicationSource } from "@/lib/founding";

// Draft key — a half-filled institution application survives reloads and
// the login redirect, so nobody retypes 40 fields after signing in.
const DRAFT_KEY = "doc_form_draft_institution";

type HealthcareInstitution = Database['public']['Tables']['healthcare_institutions']['Insert'];

interface FormErrors {
  name?: string;
  type?: string;
  license_number?: string;
  address?: string;
  phone?: string;
  email?: string;
}

// Facility types come from the institution_types table; the full MOH Zambia
// taxonomy below is the fallback so signup never shows an empty dropdown.
const TYPE_GROUP_LABELS: Record<InstitutionTypeOption['kind'], string> = {
  care: 'Hospitals, Clinics & Care Facilities',
  pharmacy: 'Pharmacies (ZAMRA licensed)',
  diagnostic: 'Laboratories & Imaging',
  support: 'Long-Term & Community Care',
};

export const HealthcareInstitutionForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Founding 10 claim tag: allowlisted ?source=founding10 only.
  const applicationSource = readApplicationSource(searchParams);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    // Basic Information
    name: "",
    type: "",
    license_number: "",
    address: "",
    city: "",
    state: "",
    country: "ZM",
    postal_code: "",
    phone: "",
    email: "",
    website: "",
    
    // Marketplace Listing Control
    list_in_marketplace: false,
    
    // Operational Details
    operational_since: "",
    number_of_beds: "",
    number_of_staff: "",
    emergency_services: false,
    ambulance_services: false,
    is_24_7: false,
    
    // Accreditation & Compliance
    accreditation_body: "",
    accreditation_number: "",
    accreditation_expiry_date: "",
    tax_id: "",
    business_registration_number: "",
    
    // Financial Information
    bank_name: "",
    bank_account_number: "",
    bank_account_name: "",
    swift_code: "",
    
    // Services & Capabilities
    services_offered: [] as string[],
    equipment_available: [] as string[],
    languages_spoken: [] as string[],
    
    // Operating Hours
    operating_hours: {
      monday: { open: "08:00", close: "17:00", closed: false },
      tuesday: { open: "08:00", close: "17:00", closed: false },
      wednesday: { open: "08:00", close: "17:00", closed: false },
      thursday: { open: "08:00", close: "17:00", closed: false },
      friday: { open: "08:00", close: "17:00", closed: false },
      saturday: { open: "08:00", close: "13:00", closed: false },
      sunday: { open: "", close: "", closed: true },
    },
  });
  
  const [currentTab, setCurrentTab] = useState("basic");
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [primarySpecialtyId, setPrimarySpecialtyId] = useState<string>();
  const [selectedCountry, setSelectedCountry] = useState<string>("ZM");
  const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, string>>({});
  const [documentValidation, setDocumentValidation] = useState<{ valid: boolean; missing: string[] }>({ valid: true, missing: [] });
  const [typeOptions, setTypeOptions] = useState<InstitutionTypeOption[]>(INSTITUTION_TYPE_OPTIONS);
  const [draftRestored, setDraftRestored] = useState(false);

  // Restore an in-progress application (e.g. after the login redirect).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft?.formData) setFormData((prev) => ({ ...prev, ...draft.formData }));
      if (Array.isArray(draft?.selectedSpecialties)) setSelectedSpecialties(draft.selectedSpecialties);
      if (typeof draft?.currentTab === 'string') setCurrentTab(draft.currentTab);
      if (typeof draft?.selectedCountry === 'string') setSelectedCountry(draft.selectedCountry);
      setDraftRestored(true);
      if (draft?.formData?.name) toast.info('Restored your in-progress application.');
    } catch {
      // corrupt draft — start fresh
    }
  }, []);

  // Persist every change so the draft survives reloads and logins.
  useEffect(() => {
    if (!draftRestored && !formData.name && selectedSpecialties.length === 0) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        formData, selectedSpecialties, currentTab, selectedCountry,
      }));
    } catch {
      // storage unavailable — form still works for this session
    }
  }, [formData, selectedSpecialties, currentTab, selectedCountry, draftRestored]);

  // Institution types are data, not code — load from the reference table,
  // fall back to the bundled MOH Zambia taxonomy when offline/empty.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('institution_types')
          .select('code, name, description')
          .eq('is_active', true)
          .order('display_order');
        if (!cancelled && !error && data && data.length > 0) {
          setTypeOptions(
            data.map((t: any) => ({
              code: t.code,
              name: t.name,
              description: t.description || '',
              kind: (/pharm|drug|dispens|health_shop/.test(t.code) ? 'pharmacy'
                : (/lab|imaging|radiolog|diagnostic|blood/.test(t.code) ? 'diagnostic'
                : (/nursing|hospice|home|rehab/.test(t.code) ? 'support' : 'care'))) as InstitutionTypeOption['kind'],
            }))
          );
        }
      } catch {
        // Fallback list already in state — signup stays usable.
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const isClinicType = ['clinic', 'dental_clinic', 'eye_clinic', 'skin_clinic', 'specialty_clinic', 'specialty_hospital'].includes(formData.type);
  const isInstitutionType = !['retail_pharmacy', 'wholesale_pharmacy', 'hospital_pharmacy', 'health_shop', 'pharmacy', 'laboratory', 'imaging_centre', 'diagnostic_centre', 'blood_bank'].includes(formData.type);
  const isPharmacyType = ['retail_pharmacy', 'wholesale_pharmacy', 'hospital_pharmacy', 'health_shop', 'pharmacy', 'dispensary', 'drug_store'].includes(formData.type);

  const getEntityType = (): 'healthcareProfessionals' | 'pharmacies' | 'institutions' => {
    if (isPharmacyType) return 'pharmacies';
    if (isInstitutionType) return 'institutions';
    return 'institutions';
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Institution name is required";
    }
    if (!formData.type) {
      newErrors.type = "Institution type is required";
    }
    if (!formData.license_number.trim()) {
      newErrors.license_number = "License number is required";
    }
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDocumentUpload = async (requirement: DocumentRequirement, file: File) => {
    if (requirement.fileType && !requirement.fileType.includes(file.type)) {
      toast.error(`Invalid file type. Allowed: ${requirement.fileType.join(', ')}`);
      return;
    }

    if (requirement.maxSizeMB && file.size > requirement.maxSizeMB * 1024 * 1024) {
      toast.error(`File too large. Maximum size: ${requirement.maxSizeMB}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setUploadedDocuments(prev => ({ ...prev, [requirement.id]: base64 }));
      toast.success(`${requirement.name} uploaded successfully`);
    };
    reader.readAsDataURL(file);
  };

  const removeDocument = (requirementId: string) => {
    setUploadedDocuments(prev => {
      const updated = { ...prev };
      delete updated[requirementId];
      return updated;
    });
  };

  const validateDocuments = () => {
    const requirements = getCountryRequirements(selectedCountry, getEntityType());
    const validation = validateDocumentUpload(uploadedDocuments, requirements);
    setDocumentValidation(validation);
    return validation.valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (!validateDocuments()) {
      toast.error("Please upload all required documents");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Draft is already persisted above — login returns here via redirect.
        toast.info("Sign in to submit — your application draft is saved.");
        navigate(authRedirectUrl(currentReturnTo()));
        return;
      }

      // 1. Create the institution record (unverified).
      // LP-1: bank/tax/registration/license fields no longer live on
      // healthcare_institutions — they are split out and upserted into
      // healthcare_institution_finance once the institution exists.
      const { base: baseFields, finance: financeFields } = splitInstitutionFinance({ ...formData });
      const institution = {
        ...baseFields,
        type: formData.type as any,
        type_code: formData.type, // Preserve exact type for dashboard routing
        admin_id: user.id,
        is_verified: false,
        operating_hours: {},
        documents_url: Object.values(uploadedDocuments)
      };

      const { data: institutionData, error: institutionError } = await supabase
        .from("healthcare_institutions" as any)
        .insert(institution)
        .select("id")
        .single();

      if (institutionError) throw institutionError;

      // LP-1: settlement/compliance fields go to the finance table.
      if (institutionData) {
        await upsertInstitutionFinance((institutionData as any).id, financeFields);
      }

      // Add the creator as institution admin in personnel table
      // (required for queue tokens, staff checks, and other institution-scoped features)
      if (institutionData) {
        await supabase
          .from("institution_personnel" as any)
          .insert({
            institution_id: (institutionData as any).id,
            user_id: user.id,
            role: 'admin',
            status: 'active',
          });
      }

      // Provision the HMS workspace immediately (departments per facility
      // type) — identical for marketplace-listed and HMS-only facilities.
      if (institutionData) {
        await provisionInstitutionWorkspace((institutionData as any).id, formData.type);
      }

      // Save specialties if clinic type
      if (isClinicType && selectedSpecialties.length > 0 && institutionData) {
        await saveInstitutionSpecialties(
          (institutionData as any).id,
          selectedSpecialties,
          primarySpecialtyId
        );
      }

      // 2. Create the application record
      const application = {
        applicant_id: user.id,
        institution_name: formData.name,
        institution_type: formData.type,
        status: 'pending',
        ...(applicationSource ? { source: applicationSource } : {})
      };

      const { error: appError } = await supabase
        .from('institution_applications' as any)
        .insert(application);

      if (appError) throw appError;

      toast.success("Institution registered successfully! Awaiting verification.");
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      navigate("/institution-status");
    } catch (error: any) {
      console.error("Error registering institution:", error);
      toast.error(friendlyErrorMessage(error, "Failed to register institution"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle multi-value inputs (services, equipment, languages)
  const [servicesInput, setServicesInput] = useState("");
  const [equipmentInput, setEquipmentInput] = useState("");
  const [languagesInput, setLanguagesInput] = useState("");

  const addService = () => {
    if (servicesInput.trim() && !formData.services_offered.includes(servicesInput.trim())) {
      setFormData({ ...formData, services_offered: [...formData.services_offered, servicesInput.trim()] });
      setServicesInput("");
    }
  };

  const removeService = (service: string) => {
    setFormData({ ...formData, services_offered: formData.services_offered.filter(s => s !== service) });
  };

  const addEquipment = () => {
    if (equipmentInput.trim() && !formData.equipment_available.includes(equipmentInput.trim())) {
      setFormData({ ...formData, equipment_available: [...formData.equipment_available, equipmentInput.trim()] });
      setEquipmentInput("");
    }
  };

  const removeEquipment = (equipment: string) => {
    setFormData({ ...formData, equipment_available: formData.equipment_available.filter(e => e !== equipment) });
  };

  const addLanguage = () => {
    if (languagesInput.trim() && !formData.languages_spoken.includes(languagesInput.trim())) {
      setFormData({ ...formData, languages_spoken: [...formData.languages_spoken, languagesInput.trim()] });
      setLanguagesInput("");
    }
  };

  const removeLanguage = (language: string) => {
    setFormData({ ...formData, languages_spoken: formData.languages_spoken.filter(l => l !== language) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-4xl mx-auto p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">Register Healthcare Institution</h2>
        <p className="text-muted-foreground">
          Complete all sections to register your institution. Choose whether to list in the public marketplace or use HMS only.
        </p>
      </div>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="basic">
            <Building2 className="h-4 w-4 mr-2" />
            Basic Info
          </TabsTrigger>
          <TabsTrigger value="documents">
            <Upload className="h-4 w-4 mr-2" />
            Documents
          </TabsTrigger>
        </TabsList>

        {/* BASIC INFORMATION TAB */}
        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Marketplace Listing</CardTitle>
              <CardDescription>
                Choose whether your institution will be publicly searchable
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg">
                <Checkbox
                  id="list_in_marketplace"
                  checked={formData.list_in_marketplace}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, list_in_marketplace: checked as boolean })
                  }
                  disabled={isSubmitting}
                />
                <div className="space-y-1">
                  <label
                    htmlFor="list_in_marketplace"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    List my institution in public marketplace
                  </label>
                  <p className="text-sm text-muted-foreground">
                    {formData.list_in_marketplace ? (
                      <>Listed on the Teledoctor Marketplace — patients can find you, book visits and order from you after verification.</>
                    ) : (
                      <>HMS-only — hidden from all public listings, but your full workspace (departments, queues, beds, staff, billing) is set up exactly the same.</>
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Essential details about your institution
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Institution Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  className={errors.name ? "border-destructive" : ""}
                  disabled={isSubmitting}
                  required
                />
                {errors.name && (
                  <p className="text-sm text-destructive mt-1">{errors.name}</p>
                )}
              </div>

        <div>
          <Label htmlFor="type">Institution Type <span className="text-destructive">*</span></Label>
          <Select
            value={formData.type}
            onValueChange={(value) => {
              setFormData({ ...formData, type: value });
              if (errors.type) setErrors({ ...errors, type: undefined });
            }}
          >
            <SelectTrigger className={errors.type ? "border-destructive" : ""}>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="max-h-[min(20rem,var(--radix-select-content-available-height))]">
              {(['care', 'pharmacy', 'diagnostic', 'support'] as const).map((kind) => {
                const group = typeOptions.filter((t) => t.kind === kind);
                if (group.length === 0) return null;
                return (
                  <SelectGroup key={kind}>
                    <SelectLabel>{TYPE_GROUP_LABELS[kind]}</SelectLabel>
                    {group.map((t) => (
                      <SelectItem key={t.code} value={t.code} title={t.description}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                );
              })}
            </SelectContent>
          </Select>
          {errors.type && (
            <p className="text-sm text-destructive mt-1">{errors.type}</p>
          )}
        </div>

        {isClinicType && (
          <SpecialtySelector
            selected={selectedSpecialties}
            primaryId={primarySpecialtyId}
            onSelectionChange={setSelectedSpecialties}
            onPrimaryChange={setPrimarySpecialtyId}
            disabled={isSubmitting}
          />
        )}

        <div>
          <Label htmlFor="license_number">License Number <span className="text-destructive">*</span></Label>
          <Input
            id="license_number"
            value={formData.license_number}
            onChange={(e) => {
              setFormData({ ...formData, license_number: e.target.value });
              if (errors.license_number) setErrors({ ...errors, license_number: undefined });
            }}
            className={errors.license_number ? "border-destructive" : ""}
            disabled={isSubmitting}
            required
          />
          {errors.license_number && (
            <p className="text-sm text-destructive mt-1">{errors.license_number}</p>
          )}
        </div>

        <div>
          <Label htmlFor="address">Address <span className="text-destructive">*</span></Label>
          <Textarea
            id="address"
            value={formData.address}
            onChange={(e) => {
              setFormData({ ...formData, address: e.target.value });
              if (errors.address) setErrors({ ...errors, address: undefined });
            }}
            className={errors.address ? "border-destructive" : ""}
            disabled={isSubmitting}
            required
          />
          {errors.address && (
            <p className="text-sm text-destructive mt-1">{errors.address}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label htmlFor="state">State/Province</Label>
            <Input
              id="state"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label htmlFor="country">Country <span className="text-destructive">*</span></Label>
            <Select
              value={selectedCountry}
              onValueChange={(value) => {
                setFormData({ ...formData, country: value });
                setSelectedCountry(value);
                setUploadedDocuments({});
                validateDocuments();
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(REGULATORY_REQUIREMENTS).map(([code, country]) => (
                  <SelectItem key={code} value={code}>
                    {country.countryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="postal_code">Postal Code</Label>
            <Input
              id="postal_code"
              value={formData.postal_code}
              onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="phone">Phone Number <span className="text-destructive">*</span></Label>
          <Input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => {
              setFormData({ ...formData, phone: e.target.value });
              if (errors.phone) setErrors({ ...errors, phone: undefined });
            }}
            className={errors.phone ? "border-destructive" : ""}
            disabled={isSubmitting}
            required
          />
          {errors.phone && (
            <p className="text-sm text-destructive mt-1">{errors.phone}</p>
          )}
        </div>

        <div>
          <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            className={errors.email ? "border-destructive" : ""}
            disabled={isSubmitting}
            required
          />
          {errors.email && (
            <p className="text-sm text-destructive mt-1">{errors.email}</p>
          )}
        </div>

        <div>
          <Label htmlFor="website">Website (Optional)</Label>
          <Input
            id="website"
            type="url"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            disabled={isSubmitting}
          />
        </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DOCUMENTS TAB */}
        <TabsContent value="documents" className="space-y-4">
      <div className="space-y-4 border-t pt-4 mt-4">
        <h3 className="text-lg font-semibold">Regulatory Documents</h3>
        <p className="text-sm text-muted-foreground">
          Upload required documents for {REGULATORY_REQUIREMENTS[selectedCountry]?.countryName}. 
          All required documents must be uploaded before submission.
        </p>

        {getCountryRequirements(selectedCountry, getEntityType()).map((requirement) => (
          <div key={requirement.id} className="border rounded-lg p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <Label className="flex items-center gap-2">
                  {requirement.name}
                  {requirement.required && <span className="text-destructive">*</span>}
                </Label>
                <p className="text-sm text-muted-foreground mt-1">{requirement.description}</p>
                {requirement.maxSizeMB && (
                  <p className="text-xs text-muted-foreground">Max size: {requirement.maxSizeMB}MB</p>
                )}
              </div>
              {uploadedDocuments[requirement.id] ? (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument(requirement.id)}
                    disabled={isSubmitting}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {requirement.required && !uploadedDocuments[requirement.id] && (
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                  )}
                </div>
              )}
            </div>

            {!uploadedDocuments[requirement.id] && (
              <div className="relative">
                <Input
                  type="file"
                  id={`doc-${requirement.id}`}
                  accept={requirement.fileType?.join(',')}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleDocumentUpload(requirement, file);
                  }}
                  disabled={isSubmitting}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById(`doc-${requirement.id}`)?.click()}
                  disabled={isSubmitting}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Document
                </Button>
              </div>
            )}
          </div>
        ))}

        {!documentValidation.valid && documentValidation.missing.length > 0 && (
          <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
            <p className="text-sm font-semibold text-destructive mb-2">Missing Required Documents:</p>
            <ul className="text-sm text-destructive list-disc list-inside space-y-1">
              {documentValidation.missing.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
        </TabsContent>
      </Tabs>



      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Registering...
          </>
        ) : (
          "Register Institution"
        )}
      </Button>
    </form>
  );
};

export default HealthcareInstitutionForm;