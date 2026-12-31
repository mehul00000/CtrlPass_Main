"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { contactSchema } from "@/lib/validation/contact";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-white placeholder:text-gray-600 transition-colors focus:border-accent-soft focus:outline-none";

export default function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending" || status === "sent") return;

    const result = contactSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setStatus("sending");
    setServerError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, company_url: honeypot }),
      });
      const data = (await res.json()) as { success: boolean; error?: string };
      if (res.ok && data.success) {
        setStatus("sent");
        track("CONTACT_SUBMITTED");
      } else {
        setStatus("error");
        setServerError(data.error ?? "Unable to send your message.");
      }
    } catch {
      setStatus("error");
      setServerError("Network error — please try again.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-[2rem] border border-accent/30 bg-accent/5 p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
          Message received
        </p>
        <h3 className="mt-4 text-2xl font-black uppercase tracking-tighter text-white">
          We&apos;ll be in touch shortly.
        </h3>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500"
          >
            Name <span className="text-accent">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
            placeholder="Your name"
            autoComplete="name"
          />
          {errors.name && (
            <p role="alert" className="mt-2 text-sm text-red-400">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500"
          >
            Email <span className="text-accent">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputClass}
            placeholder="you@company.com"
            autoComplete="email"
          />
          {errors.email && (
            <p role="alert" className="mt-2 text-sm text-red-400">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-company"
          className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500"
        >
          Company
        </label>
        <input
          id="contact-company"
          type="text"
          value={form.company}
          onChange={(e) => set("company", e.target.value)}
          className={inputClass}
          placeholder="Company or brand"
          autoComplete="organization"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-gray-500"
        >
          Message <span className="text-accent">*</span>
        </label>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          rows={6}
          className={cn(inputClass, "resize-y")}
          placeholder="What are you thinking about building?"
        />
        {errors.message && (
          <p role="alert" className="mt-2 text-sm text-red-400">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label>
          Company URL
          <input
            type="text"
            name="company_url"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      {serverError && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300"
        >
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center gap-3 self-start rounded-full bg-accent px-10 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Sending…
          </>
        ) : (
          "Send Message →"
        )}
      </button>
    </form>
  );
}
