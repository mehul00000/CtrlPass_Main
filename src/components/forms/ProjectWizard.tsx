"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import {
  BUDGET_LABELS,
  BUDGET_OPTIONS,
  PROJECT_TYPES,
  PROJECT_TYPE_LABELS,
  SERVICE_OPTIONS,
  SERVICE_OPTION_LABELS,
  TIMELINE_LABELS,
  TIMELINE_OPTIONS,
  projectRequestSchema,
  type BudgetOption,
  type ProjectType,
  type ServiceOption,
  type TimelineOption,
} from "@/lib/validation/project-request";
import FileUploader from "@/components/forms/FileUploader";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

const STEPS = [
  "About",
  "Project",
  "Services",
  "Budget",
  "Timeline",
  "Details",
  "Submit",
] as const;

interface FormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: ProjectType | "";
  services: ServiceOption[];
  budget: BudgetOption | "";
  timeline: TimelineOption | "";
  description: string;
  currentWebsite: string;
  references: string;
  competitors: string;
  specialRequirements: string;
}

const initialState: FormState = {
  name: "",
  company: "",
  email: "",
  phone: "",
  projectType: "",
  services: [],
  budget: "",
  timeline: "",
  description: "",
  currentWebsite: "",
  references: "",
  competitors: "",
  specialRequirements: "",
};

const stepSchemas = [
  projectRequestSchema.pick({ name: true, company: true, email: true, phone: true }),
  projectRequestSchema.pick({ projectType: true }),
  projectRequestSchema.pick({ services: true }),
  projectRequestSchema.pick({ budget: true }),
  projectRequestSchema.pick({ timeline: true }),
  projectRequestSchema.pick({ description: true, currentWebsite: true }),
] as const;

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Field({
  label,
  children,
  error,
  required,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500">
        {label}
        {required && <span className="ml-1 text-accent">*</span>}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-white placeholder:text-gray-600 transition-colors focus:border-accent-soft focus:outline-none";

function OptionCard({
  selected,
  label,
  onClick,
  multi,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group relative flex items-center justify-between gap-4 rounded-2xl border px-6 py-5 text-left transition-all duration-200",
        selected
          ? "border-accent bg-accent/10 text-white"
          : "border-white/10 bg-white/[0.03] text-gray-300 hover:border-accent/50 hover:bg-accent/5",
      )}
    >
      <span className="text-base font-bold md:text-lg">{label}</span>
      <span
        className={cn(
          "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border transition-colors",
          selected
            ? "border-accent bg-accent text-black"
            : "border-white/20 text-transparent group-hover:border-accent/60",
        )}
      >
        {multi ? <Check size={14} /> : selected ? <Check size={14} /> : null}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Wizard                                                              */
/* ------------------------------------------------------------------ */

export default function ProjectWizard() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    projectId: string;
    projectNumber: string;
  } | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const startedRef = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validateStep = (index: number): boolean => {
    if (index === 6) return true; // review step — server validates on submit
    const schema = stepSchemas[index];
    const payload: Record<string, unknown> = { ...form };
    if (index === 5) {
      const refs = form.references
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean);
      if (refs.length > 0) {
        const invalid = refs.find((r) => !/^https?:\/\/\S+\.\S+/i.test(r));
        if (invalid) {
          setErrors({
            references: `“${invalid}” is not a valid URL — include https://`,
          });
          return false;
        }
      }
    }
    const result = schema.safeParse(payload);
    if (result.success) {
      setErrors({});
      return true;
    }
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    setErrors(fieldErrors);
    return false;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    if (!startedRef.current) {
      startedRef.current = true;
      track("FORM_STARTED");
    }
    track("FORM_STEP_COMPLETED", { step: STEPS[step] });
    const next = Math.min(step + 1, STEPS.length - 1);
    setStep(next);
    scrollToTop();
  };

  const goBack = () => {
    setStep((prev) => Math.max(0, prev - 1));
    scrollToTop();
  };

  const handleSubmit = async () => {
    if (submitting || success) return;
    setSubmitting(true);
    setSubmitError(null);
    track("FORM_STEP_COMPLETED", { step: "Review" });

    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("company", form.company);
      fd.append("email", form.email);
      fd.append("phone", form.phone);
      if (form.projectType) fd.append("projectType", form.projectType);
      form.services.forEach((s) => fd.append("services", s));
      if (form.budget) fd.append("budget", form.budget);
      if (form.timeline) fd.append("timeline", form.timeline);
      fd.append("description", form.description);
      fd.append("currentWebsite", form.currentWebsite);
      form.references
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean)
        .forEach((r) => fd.append("references", r));
      fd.append("competitors", form.competitors);
      fd.append("specialRequirements", form.specialRequirements);
      fd.append("company_url", honeypot); // honeypot — must stay empty
      files.forEach((file) => fd.append("files", file));

      const res = await fetch("/api/project-request", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        success: boolean;
        projectId?: string;
        projectNumber?: string;
        error?: string;
      };

      if (res.ok && data.success && data.projectId && data.projectNumber) {
        track("FORM_SUBMITTED");
        setSuccess({
          projectId: data.projectId,
          projectNumber: data.projectNumber,
        });
        scrollToTop();
        return;
      }

      if (res.status === 429) {
        setSubmitError(
          "Too many submissions from your network. Please wait a minute and try again.",
        );
      } else {
        setSubmitError(
          data.error ?? "Unable to submit your project. Please try again.",
        );
      }
    } catch {
      setSubmitError(
        "Network error — please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------------------------------------------------------- */

  if (success) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center py-32 text-center">
        <div className="mb-10 rounded-full border border-accent/30 bg-accent/10 px-6 py-2 font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
          Transmission Received
        </div>
        <h1 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
          Let&apos;s build
          <span className="block text-accent">something great.</span>
        </h1>
        <p className="mt-8 max-w-md font-light leading-relaxed text-gray-400">
          We&apos;ve received your project details. Our team will review your
          requirements and contact you shortly.
        </p>
        <div className="mt-8 rounded-full border border-accent/40 bg-accent/5 px-6 py-3 font-mono text-sm tracking-[0.2em] text-accent-soft">
          Project ID: {success.projectNumber}
        </div>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/"
            className="rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft"
          >
            Back to CtrlPass
          </Link>
          <Link
            href="/work"
            className="rounded-full border border-white/25 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:border-accent-soft hover:text-accent-soft"
          >
            View Our Work
          </Link>
        </div>
      </div>
    );
  }

  const progressPercent = ((step + 1) / STEPS.length) * 100;

  return (
    <div ref={topRef} className="mx-auto max-w-6xl px-4 pb-32 md:px-12">
      {/* Progress */}
      <div className="sticky top-[68px] z-40 -mx-4 bg-ink/95 px-4 py-5 backdrop-blur-md md:-mx-12 md:px-12">
        <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500">
          <span>
            Step{" "}
            <span className="text-accent-soft">
              {String(step + 1).padStart(2, "0")}
            </span>{" "}
            / 07
          </span>
          <span className="hidden sm:block">{STEPS[step]}</span>
        </div>
        <div className="flex gap-2">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              disabled={i > step}
              onClick={() => {
                setStep(i);
                scrollToTop();
              }}
              aria-label={`Step ${i + 1}: ${label}`}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i < step
                  ? "bg-white/70"
                  : i === step
                    ? "bg-accent"
                    : "bg-white/10",
              )}
            />
          ))}
        </div>
        <div
          className="mt-2 h-px w-full bg-gradient-to-r from-accent/60 to-transparent transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-12 pt-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        {/* Step meta */}
        <div className="lg:sticky lg:top-40 lg:self-start">
          <div className="text-outline-faint text-8xl font-black tracking-tighter md:text-9xl">
            {String(step + 1).padStart(2, "0")}
          </div>
          <h1 className="mt-6 text-4xl font-black uppercase tracking-tighter text-white md:text-5xl">
            {step === 0 && "About you"}
            {step === 1 && "What are you building?"}
            {step === 2 && "What do you need?"}
            {step === 3 && "Budget"}
            {step === 4 && "Timeline"}
            {step === 5 && "Project details"}
            {step === 6 && "Your project"}
          </h1>
          <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-gray-500">
            {step === 0 && "So we know who we're building for."}
            {step === 1 && "One choice. If it's something else, pick Other."}
            {step === 2 && "Select everything that applies — we'll scope it together."}
            {step === 3 && "Every budget gets our full attention. Pick the honest range."}
            {step === 4 && "When do you want to be live?"}
            {step === 5 && "The context that makes the first call valuable."}
            {step === 6 && "One last look before transmission."}
          </p>
        </div>

        {/* Step content */}
        <div className="rounded-[2rem] border border-white/10 bg-panel p-6 md:p-10">
          {/* STEP 0 — About you */}
          {step === 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Name" required error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={inputClass}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </Field>
              <Field label="Company" error={errors.company}>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => set("company", e.target.value)}
                  className={inputClass}
                  placeholder="Company or brand"
                  autoComplete="organization"
                />
              </Field>
              <Field label="Email" required error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  className={inputClass}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  className={inputClass}
                  placeholder="+91 …"
                  autoComplete="tel"
                />
              </Field>
            </div>
          )}

          {/* STEP 1 — Project type */}
          {step === 1 && (
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PROJECT_TYPES.map((type) => (
                  <OptionCard
                    key={type}
                    label={PROJECT_TYPE_LABELS[type]}
                    selected={form.projectType === type}
                    onClick={() => set("projectType", type)}
                  />
                ))}
              </div>
              {errors.projectType && (
                <p role="alert" className="mt-4 text-sm text-red-400">
                  {errors.projectType}
                </p>
              )}
            </div>
          )}

          {/* STEP 2 — Services */}
          {step === 2 && (
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SERVICE_OPTIONS.map((service) => (
                  <OptionCard
                    key={service}
                    multi
                    label={SERVICE_OPTION_LABELS[service]}
                    selected={form.services.includes(service)}
                    onClick={() =>
                      set(
                        "services",
                        form.services.includes(service)
                          ? form.services.filter((s) => s !== service)
                          : [...form.services, service],
                      )
                    }
                  />
                ))}
              </div>
              {errors.services && (
                <p role="alert" className="mt-4 text-sm text-red-400">
                  {errors.services}
                </p>
              )}
            </div>
          )}

          {/* STEP 3 — Budget */}
          {step === 3 && (
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {BUDGET_OPTIONS.map((budget) => (
                  <OptionCard
                    key={budget}
                    label={BUDGET_LABELS[budget]}
                    selected={form.budget === budget}
                    onClick={() => set("budget", budget)}
                  />
                ))}
              </div>
              <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-gray-600">
                Budgets shape scope, never quality.
              </p>
              {errors.budget && (
                <p role="alert" className="mt-4 text-sm text-red-400">
                  {errors.budget}
                </p>
              )}
            </div>
          )}

          {/* STEP 4 — Timeline */}
          {step === 4 && (
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {TIMELINE_OPTIONS.map((timeline) => (
                  <OptionCard
                    key={timeline}
                    label={TIMELINE_LABELS[timeline]}
                    selected={form.timeline === timeline}
                    onClick={() => set("timeline", timeline)}
                  />
                ))}
              </div>
              {errors.timeline && (
                <p role="alert" className="mt-4 text-sm text-red-400">
                  {errors.timeline}
                </p>
              )}
            </div>
          )}

          {/* STEP 5 — Details */}
          {step === 5 && (
            <div className="flex flex-col gap-6">
              <Field
                label="Tell us about your business, project and what you're trying to achieve"
                required
                error={errors.description}
              >
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={6}
                  maxLength={4000}
                  className={cn(inputClass, "resize-y")}
                  placeholder="The more context you give, the sharper our first proposal will be…"
                />
                <p className="mt-2 text-right font-mono text-[10px] text-gray-600">
                  {form.description.length} / 4000 — min 30
                </p>
              </Field>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Field label="Current website" error={errors.currentWebsite}>
                  <input
                    type="url"
                    value={form.currentWebsite}
                    onChange={(e) => set("currentWebsite", e.target.value)}
                    className={inputClass}
                    placeholder="https://…"
                  />
                </Field>
                <Field label="Competitors">
                  <input
                    type="text"
                    value={form.competitors}
                    onChange={(e) => set("competitors", e.target.value)}
                    className={inputClass}
                    placeholder="Who else is in this space?"
                  />
                </Field>
              </div>

              <Field
                label="Reference websites — one per line"
                error={errors.references}
              >
                <textarea
                  value={form.references}
                  onChange={(e) => set("references", e.target.value)}
                  rows={3}
                  className={cn(inputClass, "resize-y")}
                  placeholder={"https://site-you-like.com\nhttps://another-one.com"}
                />
              </Field>

              <Field label="Special requirements">
                <input
                  type="text"
                  value={form.specialRequirements}
                  onChange={(e) => set("specialRequirements", e.target.value)}
                  className={inputClass}
                  placeholder="Compliance, integrations, deadlines…"
                />
              </Field>

              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500">
                  Project materials
                </p>
                <FileUploader files={files} onChange={setFiles} />
              </div>
            </div>
          )}

          {/* STEP 6 — Review + submit */}
          {step === 6 && (
            <div className="flex flex-col gap-6">
              <SummaryRow
                label="Company / Name"
                value={[form.name, form.company].filter(Boolean).join(" — ")}
                onEdit={() => setStep(0)}
              />
              <SummaryRow
                label="Project Type"
                value={form.projectType ? PROJECT_TYPE_LABELS[form.projectType] : ""}
                onEdit={() => setStep(1)}
              />
              <SummaryRow
                label="Services"
                value={form.services
                  .map((s) => SERVICE_OPTION_LABELS[s])
                  .join(", ")}
                onEdit={() => setStep(2)}
              />
              <SummaryRow
                label="Budget"
                value={form.budget ? BUDGET_LABELS[form.budget] : ""}
                onEdit={() => setStep(3)}
              />
              <SummaryRow
                label="Timeline"
                value={form.timeline ? TIMELINE_LABELS[form.timeline] : ""}
                onEdit={() => setStep(4)}
              />
              <SummaryRow
                label="Description"
                value={form.description}
                onEdit={() => setStep(5)}
              />
              {form.currentWebsite && (
                <SummaryRow
                  label="Current Website"
                  value={form.currentWebsite}
                  onEdit={() => setStep(5)}
                />
              )}
              {files.length > 0 && (
                <SummaryRow
                  label="Files"
                  value={files.map((f) => f.name).join(", ")}
                  onEdit={() => setStep(5)}
                />
              )}

              {/* Honeypot — visually hidden, ignored by humans */}
              <div className="hidden" aria-hidden>
                <label>
                  Company URL
                  <input
                    type="text"
                    name="company_url"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setHoneypot(e.target.value)
                    }
                  />
                </label>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300"
                >
                  {submitError}
                </p>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="group mt-2 inline-flex items-center justify-center gap-3 rounded-full bg-accent px-10 py-5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Transmitting…
                  </>
                ) : (
                  "Submit Project →"
                )}
              </button>
            </div>
          )}

          {/* Navigation */}
          {step < 6 && (
            <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-8">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 0}
                className="font-mono text-xs uppercase tracking-[0.2em] text-gray-500 transition-colors hover:text-white disabled:invisible"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft"
              >
                Continue →
              </button>
            </div>
          )}
          {step === 6 && (
            <div className="mt-10 flex items-center border-t border-white/10 pt-8">
              <button
                type="button"
                onClick={goBack}
                disabled={submitting}
                className="font-mono text-xs uppercase tracking-[0.2em] text-gray-500 transition-colors hover:text-white disabled:opacity-50"
              >
                ← Back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary row                                                         */
/* ------------------------------------------------------------------ */

function SummaryRow({
  label,
  value,
  onEdit,
}: {
  label: string;
  value: string;
  onEdit: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-white/10 pb-4">
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-gray-600">
          {label}
        </p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-300">
          {value || "—"}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex-shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft transition-colors hover:text-accent-soft"
      >
        Edit
      </button>
    </div>
  );
}
