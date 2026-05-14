"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { createBrowserClient } from "@/lib/supabase";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { ListingCategory, AITool } from "@/lib/types";
import { Upload, X } from "lucide-react";

const CATEGORIES: ListingCategory[] = [
  "Productivity",
  "Finance",
  "Marketing",
  "HR & Admin",
  "Developer Tools",
  "Other",
];

const AI_TOOLS: AITool[] = ["Lovable", "Bolt", "v0", "Cursor", "Replit", "Other"];

type StepErrors = Record<string, string>;

interface FormData {
  name: string;
  short_description: string;
  description: string;
  category: ListingCategory;
  ai_tool: AITool;
  app_url: string;
  demo_url: string;
  screenshots: File[];
  price: string;
  pricing_type: "one-time" | "monthly";
  agree: boolean;
}

const INITIAL: FormData = {
  name: "",
  short_description: "",
  description: "",
  category: "Productivity",
  ai_tool: "Lovable",
  app_url: "",
  demo_url: "",
  screenshots: [],
  price: "",
  pricing_type: "one-time",
  agree: false,
};

function isValidUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createBrowserClient();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<StepErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/signin");
      else setAuthed(true);
    });
  }, []);

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validateStep1(): StepErrors {
    const e: StepErrors = {};
    if (!form.name.trim()) e.name = "App name is required";
    if (form.name.length > 60) e.name = "Max 60 characters";
    if (!form.short_description.trim())
      e.short_description = "Short description is required";
    if (form.short_description.length > 120)
      e.short_description = "Max 120 characters";
    if (!form.description.trim()) e.description = "Description is required";
    return e;
  }

  function validateStep2(): StepErrors {
    const e: StepErrors = {};
    if (!form.app_url.trim()) e.app_url = "App URL is required";
    else if (!isValidUrl(form.app_url)) e.app_url = "Must be a valid URL";
    if (form.demo_url && !isValidUrl(form.demo_url))
      e.demo_url = "Must be a valid URL";
    if (form.screenshots.length < 2)
      e.screenshots = "Please upload at least 2 screenshots";
    return e;
  }

  function validateStep3(): StepErrors {
    const e: StepErrors = {};
    const price = parseFloat(form.price);
    if (!form.price) e.price = "Price is required";
    else if (isNaN(price) || price < 3) e.price = "Minimum price is £3";
    if (!form.agree) e.agree = "You must agree to the seller terms";
    return e;
  }

  function nextStep() {
    let errs: StepErrors = {};
    if (step === 1) errs = validateStep1();
    if (step === 2) errs = validateStep2();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setStep((s) => s + 1);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/")
    );
    set("screenshots", [...form.screenshots, ...files].slice(0, 6));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateStep3();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const screenshotUrls: string[] = [];
      for (const file of form.screenshots) {
        const ext = file.name.split(".").pop();
        const path = `screenshots/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage
          .from("listings")
          .upload(path, file);
        if (!error) {
          const { data: urlData } = supabase.storage
            .from("listings")
            .getPublicUrl(path);
          screenshotUrls.push(urlData.publicUrl);
        }
      }

      const pricePence = Math.round(parseFloat(form.price) * 100);

      const { error: insertError } = await supabase.from("listings").insert({
        seller_id: user.id,
        name: form.name.trim(),
        short_description: form.short_description.trim(),
        description: form.description.trim(),
        category: form.category,
        ai_tool: form.ai_tool,
        app_url: form.app_url.trim(),
        demo_url: form.demo_url.trim() || null,
        screenshots: screenshotUrls,
        price: pricePence,
        pricing_type: form.pricing_type,
        status: "pending",
        verified: false,
        featured: false,
        rating_average: 0,
        review_count: 0,
        sales_count: 0,
      });

      if (insertError) throw insertError;

      await fetch("/api/notify/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, name: form.name }),
      });

      showToast("App submitted for review!", "success");
      router.push("/dashboard");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Submission failed",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (authed === null) return null;

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="font-[family-name:var(--font-instrument-serif)] text-3xl text-[#1A1A1A] mb-2">
        Submit your app
      </h1>
      <p className="text-sm text-[#6B7280] mb-8">
        Once submitted, our team will review your app within 48 hours.
      </p>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium",
                s < step
                  ? "bg-[#2ECC71] text-white"
                  : s === step
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-[#E5E7EB] text-[#6B7280]"
              )}
            >
              {s < step ? "✓" : s}
            </div>
            <span className="text-xs text-[#6B7280]">
              {s === 1 ? "Details" : s === 2 ? "Links & media" : "Pricing"}
            </span>
            {s < 3 && <div className="w-8 h-px bg-[#E5E7EB]" />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="space-y-4">
          <Input
            label="App name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="My Awesome App"
            error={errors.name}
            maxLength={60}
            helperText={`${form.name.length}/60 characters`}
          />
          <Input
            label="Short description"
            value={form.short_description}
            onChange={(e) => set("short_description", e.target.value)}
            placeholder="One line that tells buyers what it does"
            error={errors.short_description}
            maxLength={120}
            helperText={`${form.short_description.length}/120 characters`}
          />
          <Textarea
            label="Full description"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Describe your app in detail — what it does, who it's for, and what makes it special"
            error={errors.description}
            className="min-h-[140px]"
          />
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => set("category", e.target.value as ListingCategory)}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="AI tool used"
            value={form.ai_tool}
            onChange={(e) => set("ai_tool", e.target.value as AITool)}
            options={AI_TOOLS.map((t) => ({ value: t, label: t }))}
          />
          <Button fullWidth onClick={nextStep}>
            Next: Links & media
          </Button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="space-y-4">
          <Input
            label="Live app URL"
            type="url"
            value={form.app_url}
            onChange={(e) => set("app_url", e.target.value)}
            placeholder="https://myapp.vercel.app"
            error={errors.app_url}
          />
          <Input
            label="Demo URL (optional)"
            type="url"
            value={form.demo_url}
            onChange={(e) => set("demo_url", e.target.value)}
            placeholder="Leave blank to use app URL"
            error={errors.demo_url}
          />

          {/* Screenshots */}
          <div>
            <label className="text-sm font-medium text-[#1A1A1A] block mb-1">
              Screenshots <span className="text-[#6B7280]">(min 2)</span>
            </label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={cn(
                "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
                errors.screenshots
                  ? "border-red-400 bg-red-50"
                  : "border-[#E5E7EB] hover:border-[#1A1A1A] bg-[#F8F7F4]"
              )}
              onClick={() => {
                const input = document.getElementById("screenshot-input");
                if (input) input.click();
              }}
            >
              <Upload size={20} className="mx-auto text-[#9CA3AF] mb-2" />
              <p className="text-sm text-[#6B7280]">
                Drag & drop or click to upload
              </p>
              <p className="text-xs text-[#9CA3AF] mt-1">PNG, JPG up to 5MB</p>
            </div>
            <input
              id="screenshot-input"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                set(
                  "screenshots",
                  [...form.screenshots, ...files].slice(0, 6)
                );
              }}
            />
            {errors.screenshots && (
              <p className="text-xs text-red-600 mt-1">{errors.screenshots}</p>
            )}
            {form.screenshots.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {form.screenshots.map((file, i) => (
                  <div key={i} className="relative">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Screenshot ${i + 1}`}
                      className="w-20 h-14 object-cover rounded-lg border border-[#E5E7EB]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        set(
                          "screenshots",
                          form.screenshots.filter((_, j) => j !== i)
                        )
                      }
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#1A1A1A] text-white rounded-full flex items-center justify-center"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(1)} fullWidth>
              Back
            </Button>
            <Button onClick={nextStep} fullWidth>
              Next: Pricing
            </Button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#1A1A1A] block mb-1">
              Price (£)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#6B7280]">
                £
              </span>
              <input
                type="number"
                min="3"
                step="0.01"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                className={cn(
                  "w-full pl-7 pr-4 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]",
                  errors.price ? "border-red-500" : "border-[#E5E7EB]"
                )}
                placeholder="29.00"
              />
            </div>
            {errors.price && (
              <p className="text-xs text-red-600 mt-1">{errors.price}</p>
            )}
          </div>

          {/* Pricing type */}
          <div>
            <p className="text-sm font-medium text-[#1A1A1A] mb-2">
              Pricing type
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["one-time", "monthly"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set("pricing_type", type)}
                  className={cn(
                    "border rounded-xl p-3 text-sm transition-all",
                    form.pricing_type === type
                      ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                      : "border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#1A1A1A]"
                  )}
                >
                  {type === "one-time" ? "One-time" : "Monthly"}
                </button>
              ))}
            </div>
          </div>

          {/* Agreement */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => set("agree", e.target.checked)}
              className="mt-0.5 rounded"
            />
            <span className="text-sm text-[#6B7280]">
              I agree to the seller terms: Shipd takes a 30% commission on all
              sales, and I confirm this app works as described.
            </span>
          </label>
          {errors.agree && (
            <p className="text-xs text-red-600">{errors.agree}</p>
          )}

          <div className="flex gap-3">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setStep(2)}
              fullWidth
            >
              Back
            </Button>
            <Button type="submit" disabled={submitting} fullWidth>
              {submitting ? "Submitting..." : "Submit for review"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
