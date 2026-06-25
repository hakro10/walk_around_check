"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Check, AlertTriangle, ShieldAlert } from "lucide-react";
import { getChecklist } from "@/lib/checklist";
import { cn } from "@/lib/utils";

const setupSchema = z.object({
  driver_name: z.string().min(2, "Driver Name is required"),
  vehicle_reg: z.string().min(2, "Vehicle Registration is required"),
  vehicle_model: z.string().min(2, "Vehicle Brand/Model is required"),
  odometer_reading: z.number().min(0, "Odometer must be valid"),
  has_trailer: z.boolean(),
  trailer_reg: z.string().optional(),
}).refine(data => {
  if (data.has_trailer && !data.trailer_reg) return false;
  return true;
}, {
  message: "Trailer Registration is required when towing a trailer",
  path: ["trailer_reg"]
});

type SetupFormValues = z.infer<typeof setupSchema>;

type Defect = {
  is_passed: boolean;
  notes?: string;
  photo_file?: File | null;
  photo_preview?: string;
};

type InspectionState = Record<string, Defect>;

export default function NewInspectionPage() {
  const [step, setStep] = useState<"setup" | "checklist" | "review">("setup");
  const [setupData, setSetupData] = useState<SetupFormValues | null>(null);
  const [inspectionState, setInspectionState] = useState<InspectionState>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SetupFormValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      driver_name: "",
      vehicle_reg: "",
      vehicle_model: "",
      odometer_reading: 0,
      has_trailer: false,
      trailer_reg: "",
    }
  });

  const hasTrailer = form.watch("has_trailer");

  const onSetupSubmit = (data: SetupFormValues) => {
    setSetupData(data);
    // Initialize checklist state
    const checklist = getChecklist(data.has_trailer);
    const initial: InspectionState = {};
    checklist.forEach(item => {
      if (!inspectionState[item.code]) {
        initial[item.code] = { is_passed: true };
      } else {
        initial[item.code] = inspectionState[item.code];
      }
    });
    setInspectionState(prev => ({ ...prev, ...initial }));
    setStep("checklist");
  };

  const currentChecklist = setupData ? getChecklist(setupData.has_trailer) : [];

  const handleDefectChange = (code: string, field: keyof Defect, value: string | boolean) => {
    setInspectionState(prev => ({
      ...prev,
      [code]: { ...prev[code], [field]: value }
    }));
  };

  const handlePhotoUpload = (code: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const previewUrl = URL.createObjectURL(file);
      setInspectionState(prev => ({
        ...prev,
        [code]: { ...prev[code], photo_file: file, photo_preview: previewUrl }
      }));
    }
  };

  const isChecklistComplete = currentChecklist.every(item => {
    const state = inspectionState[item.code];
    if (!state) return false;
    if (!state.is_passed && (!state.notes || state.notes.trim() === '')) return false;
    return true;
  });

  const hasSafetyCriticalDefect = currentChecklist.some(item => 
    !inspectionState[item.code]?.is_passed && item.isSafetyCritical
  );
  
  const hasAnyDefect = currentChecklist.some(item => 
    !inspectionState[item.code]?.is_passed
  );

  const onSubmitFinal = async () => {
    setIsSubmitting(true);
    // TODO: Integrate with Supabase
    // 1. Upload photos to Storage
    // 2. Insert into 'inspections' table
    // 3. Insert into 'inspection_items' table
    await new Promise(r => setTimeout(r, 1500)); // Simulate network request
    alert("Inspection submitted successfully!");
    window.location.href = "/";
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-8">
        {["setup", "checklist", "review"].map((s, i) => (
          <div key={s} className="flex flex-col items-center flex-1">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
              step === s ? "bg-primary text-primary-foreground" : 
              (["setup", "checklist", "review"].indexOf(step) > i ? "bg-primary/50 text-primary-foreground" : "bg-muted text-muted-foreground")
            )}>
              {i + 1}
            </div>
            <span className="text-xs mt-2 capitalize font-medium text-muted-foreground">{s}</span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Vehicle Setup</h2>
              <p className="text-muted-foreground text-sm">Enter the details of the vehicle you are inspecting.</p>
            </div>

            <form onSubmit={form.handleSubmit(onSetupSubmit)} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Driver Name</label>
                <input
                  {...form.register("driver_name")}
                  className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="e.g. John Doe"
                />
                {form.formState.errors.driver_name && (
                  <p className="text-sm text-destructive">{form.formState.errors.driver_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Vehicle Registration</label>
                <input
                  {...form.register("vehicle_reg")}
                  className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring uppercase"
                  placeholder="e.g. 211-D-12345"
                />
                {form.formState.errors.vehicle_reg && (
                  <p className="text-sm text-destructive">{form.formState.errors.vehicle_reg.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Vehicle Brand & Model</label>
                <input
                  {...form.register("vehicle_model")}
                  className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="e.g. Volvo FH, Renault T-Range"
                />
                {form.formState.errors.vehicle_model && (
                  <p className="text-sm text-destructive">{form.formState.errors.vehicle_model.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Odometer Reading</label>
                <input
                  type="number"
                  {...form.register("odometer_reading", { valueAsNumber: true })}
                  className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="has_trailer"
                  {...form.register("has_trailer")}
                  className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary bg-transparent"
                />
                <label htmlFor="has_trailer" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  I am pulling a trailer today
                </label>
              </div>

              {hasTrailer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-2 pt-2"
                >
                  <label className="text-sm font-medium">Trailer Registration / ID</label>
                  <input
                    {...form.register("trailer_reg")}
                    className="flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring uppercase"
                    placeholder="Trailer Reg"
                  />
                  {form.formState.errors.trailer_reg && (
                    <p className="text-sm text-destructive">{form.formState.errors.trailer_reg.message}</p>
                  )}
                </motion.div>
              )}

              <div className="pt-6">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-12"
                >
                  Start Inspection <ArrowRight className="ml-2 h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {step === "checklist" && (
          <motion.div
            key="checklist"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
             <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Checklist</h2>
                <p className="text-muted-foreground text-sm">Mark any defects found.</p>
              </div>
              <button 
                onClick={() => setStep("setup")}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center"
              >
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </button>
            </div>

            <div className="space-y-8 pb-20">
              {['In-Cab', 'External', 'Trailer'].map(category => {
                const items = currentChecklist.filter(i => i.category === category);
                if (items.length === 0) return null;
                return (
                  <div key={category} className="space-y-4">
                    <h3 className="font-semibold text-lg border-b border-border pb-2">{category} Checks</h3>
                    <div className="space-y-4">
                      {items.map(item => {
                        const state = inspectionState[item.code] || { is_passed: true };
                        return (
                          <div key={item.code} className="rounded-xl border border-border bg-card overflow-hidden">
                            <div className="p-4 flex items-center justify-between">
                              <div className="pr-4 flex-1">
                                <span className="font-medium text-sm md:text-base">{item.label}</span>
                                {item.isSafetyCritical && (
                                  <span className="ml-2 inline-flex items-center rounded-full bg-red-100 dark:bg-red-900/30 px-2 py-0.5 text-xs font-semibold text-red-800 dark:text-red-300">
                                    Safety Critical
                                  </span>
                                )}
                              </div>
                              <div className="flex space-x-2 shrink-0">
                                <button
                                  onClick={() => handleDefectChange(item.code, 'is_passed', true)}
                                  className={cn(
                                    "h-10 w-10 sm:w-20 sm:h-10 rounded-md flex items-center justify-center text-sm font-medium transition-all",
                                    state.is_passed 
                                      ? "bg-green-500/20 text-green-600 border border-green-500/50" 
                                      : "bg-muted text-muted-foreground hover:bg-green-500/10"
                                  )}
                                >
                                  <Check className="h-5 w-5 sm:mr-1" />
                                  <span className="hidden sm:inline">Pass</span>
                                </button>
                                <button
                                  onClick={() => handleDefectChange(item.code, 'is_passed', false)}
                                  className={cn(
                                    "h-10 w-10 sm:w-20 sm:h-10 rounded-md flex items-center justify-center text-sm font-medium transition-all",
                                    !state.is_passed 
                                      ? "bg-red-500/20 text-red-600 border border-red-500/50" 
                                      : "bg-muted text-muted-foreground hover:bg-red-500/10"
                                  )}
                                >
                                  <AlertTriangle className="h-5 w-5 sm:mr-1" />
                                  <span className="hidden sm:inline">Fail</span>
                                </button>
                              </div>
                            </div>
                            
                            {/* Defect Details Section */}
                            <AnimatePresence>
                              {!state.is_passed && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="border-t border-border bg-muted/30"
                                >
                                  <div className="p-4 space-y-4">
                                    <div className="space-y-2">
                                      <label className="text-xs font-medium text-destructive flex items-center">
                                        * Defect Notes Required
                                      </label>
                                      <textarea
                                        value={state.notes || ''}
                                        onChange={(e) => handleDefectChange(item.code, 'notes', e.target.value)}
                                        placeholder="Describe the defect in detail..."
                                        className="min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive/50"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-xs font-medium mb-2 block text-muted-foreground">
                                        Photographic Evidence
                                      </label>
                                      <div className="flex items-center space-x-4">
                                        <label className="cursor-pointer inline-flex items-center justify-center rounded-md border border-input bg-transparent px-4 py-2 text-sm font-medium shadow-sm hover:bg-accent hover:text-accent-foreground">
                                          <Camera className="mr-2 h-4 w-4" />
                                          {state.photo_preview ? "Retake Photo" : "Take Photo"}
                                          <input 
                                            type="file" 
                                            accept="image/*" 
                                            capture="environment"
                                            className="hidden" 
                                            onChange={(e) => handlePhotoUpload(item.code, e)}
                                          />
                                        </label>
                                        {state.photo_preview && (
                                          // eslint-disable-next-line @next/next/no-img-element
                                          <img src={state.photo_preview} alt="Defect" className="h-12 w-12 rounded object-cover border border-border" />
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-border z-10">
              <div className="max-w-3xl mx-auto">
                <button
                  onClick={() => setStep("review")}
                  disabled={!isChecklistComplete}
                  className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-14"
                >
                  Review & Submit
                </button>
                {!isChecklistComplete && (
                  <p className="text-xs text-center text-destructive mt-2">
                    Please provide notes for all failed items before continuing.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {step === "review" && (
          <motion.div
            key="review"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 pb-20"
          >
             <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Review Check</h2>
                <p className="text-muted-foreground text-sm">Please review before final submission.</p>
              </div>
              <button 
                onClick={() => setStep("checklist")}
                className="text-sm text-muted-foreground hover:text-foreground flex items-center"
              >
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </button>
            </div>

            {hasSafetyCriticalDefect && (
              <div className="rounded-lg border-2 border-destructive bg-destructive/10 p-4 flex items-start space-x-3 shadow-sm">
                <ShieldAlert className="h-6 w-6 text-destructive shrink-0" />
                <div>
                  <h3 className="font-bold text-destructive">VEHICLE IS NOT ROADWORTHY</h3>
                  <p className="text-sm text-destructive/90 font-medium">
                    DO NOT DRIVE. You have reported a safety critical defect. Please inform your transport manager immediately.
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-border bg-card p-4 space-y-4">
               <h3 className="font-semibold text-lg border-b border-border pb-2">Summary</h3>
               <div className="grid grid-cols-2 gap-4 text-sm">
                 <div>
                   <span className="text-muted-foreground block text-xs">Date & Time</span>
                   <span className="font-medium">{new Date().toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</span>
                 </div>
                 <div>
                   <span className="text-muted-foreground block text-xs">Driver</span>
                   <span className="font-medium">{setupData?.driver_name}</span>
                 </div>
                 <div>
                   <span className="text-muted-foreground block text-xs">Vehicle Reg</span>
                   <span className="font-medium uppercase">{setupData?.vehicle_reg}</span>
                 </div>
                 <div>
                   <span className="text-muted-foreground block text-xs">Brand/Model</span>
                   <span className="font-medium">{setupData?.vehicle_model}</span>
                 </div>
                 <div>
                   <span className="text-muted-foreground block text-xs">Odometer</span>
                   <span className="font-medium">{setupData?.odometer_reading}</span>
                 </div>
                 {setupData?.has_trailer && (
                   <div>
                     <span className="text-muted-foreground block text-xs">Trailer</span>
                     <span className="font-medium uppercase">{setupData.trailer_reg}</span>
                   </div>
                 )}
               </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-4">
               <div className="flex items-center justify-between border-b border-border pb-2">
                 <h3 className="font-semibold text-lg">Full Inspection Details</h3>
                 {hasAnyDefect ? (
                   <div className="text-destructive font-bold flex items-center text-sm">
                     <AlertTriangle className="mr-1 h-4 w-4" /> Defective
                   </div>
                 ) : (
                   <div className="text-green-500 font-bold flex items-center text-sm">
                     <Check className="mr-1 h-4 w-4" /> Nil Defect
                   </div>
                 )}
               </div>
               
               <div className="space-y-2">
                 {currentChecklist.map(item => {
                   const state = inspectionState[item.code];
                   if (!state) return null;
                   return (
                     <div key={item.code} className="flex flex-col space-y-1 py-2 border-b border-border/40 last:border-0">
                       <div className="flex items-start justify-between">
                         <span className="text-sm font-medium pr-4 text-foreground/90">{item.label}</span>
                         {state.is_passed ? (
                           <span className="inline-flex items-center text-xs font-bold text-green-600 dark:text-green-500 shrink-0 bg-green-500/10 px-2 py-0.5 rounded">
                             <Check className="mr-1 h-3 w-3" /> Pass
                           </span>
                         ) : (
                           <span className="inline-flex items-center text-xs font-bold text-destructive shrink-0 bg-destructive/10 px-2 py-0.5 rounded">
                             <AlertTriangle className="mr-1 h-3 w-3" /> Fail
                           </span>
                         )}
                       </div>
                       {!state.is_passed && state.notes && (
                         <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-md mt-1 border border-border/50">
                           <span className="font-semibold text-foreground/70">Notes:</span> {state.notes}
                         </div>
                       )}
                     </div>
                   )
                 })}
               </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-md border-t border-border z-10">
              <div className="max-w-3xl mx-auto">
                <button
                  onClick={onSubmitFinal}
                  disabled={isSubmitting}
                  className={cn(
                    "w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-base font-bold transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 shadow h-14",
                    hasSafetyCriticalDefect 
                      ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" 
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  {isSubmitting ? "Submitting (Tamper-proof lock)..." : "Sign & Submit Inspection"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
