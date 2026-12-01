import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Utensils, AlertTriangle, CheckCircle2, Plus, Loader2, RefreshCw } from "lucide-react";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useHospitalModule } from "@/hooks/useHospitalModule";
import { useHospitalPatients } from "@/hooks/useHospitalPatients";
import { HospitalPatientSelect } from "@/components/hospital/HospitalPatientSelect";
import { usePatientNames } from "@/hooks/usePatientNames";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { friendlyErrorMessage } from "@/utils/friendly-error";

// Live diet_plans shape (diet_plans_diet_type_check): the CHECK domain is
// lowercase — 'regular', 'diabetic', 'low_sodium', 'low_fat', 'liquid',
// 'soft', 'pureed', 'high_protein', 'renal', 'custom'. There are NO
// calories_per_day / meals_per_day columns, `restrictions` is text (not an
// array), and patient_id + prescribed_by are required. The previous payload
// sent phantom columns, a 'Regular' diet_type and no patient_id, so every
// prescribe failed with 400 PGRST204. Mirrors the working
// NutritionistWorkflow.tsx payload; the calorie target is folded into
// `notes` text instead of a column that does not exist.
const DIET_TYPES = [
  { value: "regular", label: "Regular" },
  { value: "diabetic", label: "Diabetic / Low Sugar" },
  { value: "low_sodium", label: "Low Sodium" },
  { value: "low_fat", label: "Low Fat" },
  { value: "liquid", label: "Liquid Diet" },
  { value: "soft", label: "Soft Diet" },
  { value: "pureed", label: "Pureed" },
  { value: "high_protein", label: "High Protein" },
  { value: "renal", label: "Renal" },
  { value: "custom", label: "Custom" },
];

export const DietManagement = ({ hospital }: { hospital: any }) => {
  const { user } = useAuth();
  const { patients } = useHospitalPatients(hospital?.id);
  const [showPrescribeDiet, setShowPrescribeDiet] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: "",
    diet_type: "regular",
    restrictions: "",
    allergies: "",
    start_date: new Date().toISOString().split("T")[0],
    end_date: "",
    notes: "",
    calories_per_day: "",
  });

  const { data: plans, loading, error, refresh } = useHospitalModule<any>(
    "diet_plans", "hospital_id", hospital?.id, { orderBy: "start_date", ascending: false }
  );
  const { nameFor } = usePatientNames(plans.map((p) => p.patient_id));

  const today = new Date().toISOString().slice(0, 10);
  const activePlans = plans.filter((p) => !p.end_date || p.end_date >= today);
  const withAllergies = plans.filter((p) => p.allergies && String(p.allergies).trim().length > 0);

  const handlePrescribeDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.diet_type || !form.start_date) return;
    if (!user) {
      toast.error("You must be signed in");
      return;
    }
    setIsSubmitting(true);
    try {
      const notes = [
        form.calories_per_day ? `Calorie target: ${form.calories_per_day} kcal/day` : null,
        form.notes ? form.notes : null,
      ].filter(Boolean).join("\n");
      const { error: err } = await (supabase.from("diet_plans" as any) as any).insert({
        hospital_id: hospital.id,
        patient_id: form.patient_id,
        prescribed_by: user.id,
        diet_type: form.diet_type,
        restrictions: form.restrictions.trim() || null,
        allergies: form.allergies.trim() || null,
        start_date: form.start_date,
        end_date: form.end_date || null,
        notes: notes || null,
      });
      if (err) throw err;
      toast.success("Diet plan prescribed successfully");
      setShowPrescribeDiet(false);
      setForm({
        patient_id: "",
        diet_type: "regular",
        restrictions: "",
        allergies: "",
        start_date: new Date().toISOString().split("T")[0],
        end_date: "",
        notes: "",
        calories_per_day: "",
      });
      refresh();
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to prescribe diet plan"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 font-sans text-foreground">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center border-b border-border pb-3">
        <div>
          <h3 className="text-base font-semibold flex items-center gap-2">
            <Utensils className="h-5 w-5 text-primary-500" />
            Inpatient Clinical Diet & Nutrition WorkOS
          </h3>
          <p className="text-xs text-muted-foreground font-medium">
            Manage prescribed nutrition plans, food allergies, and dietary restrictions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="px-3 py-1.5 rounded-md bg-muted hover:bg-muted font-bold text-xs flex items-center gap-1"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            onClick={() => setShowPrescribeDiet(true)}
            className="px-3.5 py-1.5 rounded-md bg-gold hover:bg-gold-deep text-gold-ink font-semibold text-xs transition-all flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> Prescribe Diet
          </button>
        </div>
      </div>

      {/* Telemetry Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-card border border-border text-center">
          <Utensils className="h-5 w-5 mx-auto text-primary-500 mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">{activePlans.length}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase">Active Meal Plans</div>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-border text-center">
          <AlertTriangle className="h-5 w-5 mx-auto text-error-500 mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">{withAllergies.length}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase">Known Allergies</div>
        </div>

        <div className="p-3.5 rounded-xl bg-card border border-border text-center">
          <CheckCircle2 className="h-5 w-5 mx-auto text-success-500 mb-1" />
          <div className="text-2xl font-bold text-foreground tabular-nums">{plans.length}</div>
          <div className="text-xs text-muted-foreground font-bold uppercase">Total Plans Issued</div>
        </div>
      </div>

      {/* Active Plans List */}
      <div className="w-full overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border bg-canvas text-xs font-semibold uppercase text-muted-foreground">
              <th className="py-2.5 px-4">Patient Name</th>
              <th className="py-2.5 px-3">Diet Category</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3">Restrictions</th>
              <th className="py-2.5 px-3">Known Allergies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {plans.map((p) => (
              <tr key={p.id} className="hover:bg-muted transition-colors">
                <td className="py-3 px-4 font-bold text-foreground">{nameFor(p.patient_id) || "Inpatient Resident"}</td>
                <td className="py-3 px-3 font-semibold text-primary-500">{p.diet_type ? p.diet_type.charAt(0).toUpperCase() + p.diet_type.slice(1).replace(/_/g, " ") : "Regular"}</td>
                <td className="py-3 px-3 text-center">
                  {!p.end_date || p.end_date >= today ? (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-success-700">Active Plan</span>
                  ) : (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-slate-600">Completed</span>
                  )}
                </td>
                <td className="py-3 px-3 font-mono">
                  {p.restrictions ? p.restrictions : "None"}
                </td>
                <td className="py-3 px-3 font-bold text-error-500">
                  {p.allergies || "None Reported"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Prescribe Diet Modal */}
      <Dialog open={showPrescribeDiet} onOpenChange={setShowPrescribeDiet}>
        <DialogContent className="sm:max-w-[450px] bg-card border border-border">
          <DialogHeader>
            <DialogTitle className="font-semibold text-base">Prescribe Inpatient Diet Plan</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePrescribeDiet} className="space-y-3 py-2 text-xs">
            <div>
              <HospitalPatientSelect
                institutionId={hospital?.id}
                patients={patients}
                value={form.patient_id}
                onChange={(id) => setForm({ ...form, patient_id: id })}
                label="Patient *"
              />
            </div>
            <div>
              <label className="font-semibold text-muted-foreground uppercase">Diet Type *</label>
              <select
                className="w-full mt-1 p-2 rounded-md border border-border font-bold"
                value={form.diet_type}
                onChange={(e) => setForm({ ...form, diet_type: e.target.value })}
              >
                {DIET_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-muted-foreground uppercase">Restrictions</label>
              <input
                type="text"
                value={form.restrictions}
                onChange={(e) => setForm({ ...form, restrictions: e.target.value })}
                placeholder="e.g. no added salt, no peanuts"
                className="w-full mt-1 p-2 rounded-md border border-border font-bold"
              />
            </div>
            <div>
              <label className="font-semibold text-muted-foreground uppercase">Allergies</label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                placeholder="e.g. shellfish"
                className="w-full mt-1 p-2 rounded-md border border-border font-bold"
              />
            </div>
            <div>
              <label className="font-semibold text-muted-foreground uppercase">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Meal plan details…"
                rows={2}
                className="w-full mt-1 p-2 rounded-md border border-border font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted-foreground uppercase">Start Date *</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="w-full mt-1 p-2 rounded-md border border-border font-bold"
                  required
                />
              </div>
              <div>
                <label className="font-semibold text-muted-foreground uppercase">End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="w-full mt-1 p-2 rounded-md border border-border font-bold"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-muted-foreground uppercase">Calories / Day</label>
              <input
                type="number"
                value={form.calories_per_day}
                onChange={(e) => setForm({ ...form, calories_per_day: e.target.value })}
                placeholder="1800"
                className="w-full mt-1 p-2 rounded-md border border-border font-bold"
              />
            </div>
            <DialogFooter>
              <button type="button" onClick={() => setShowPrescribeDiet(false)} className="px-3 py-1.5 text-xs font-bold text-slate-500">
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 rounded-md bg-primary-500 text-white text-xs font-bold">
                {isSubmitting ? "Saving..." : "Prescribe Diet Plan"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DietManagement;
