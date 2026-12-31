"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, Check, Code2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import Logo from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  useBackendStatus,
  useSafeClerkUser,
  useSafeMutation,
  useSafeQuery,
} from "@/lib/backend";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const router = useRouter();
  const toast = useToast();
  const { fullyConnected } = useBackendStatus();
  const { user: clerkUser } = useSafeClerkUser();
  const me = useSafeQuery<any>(api.users.me, {});
  const completeOnboarding = useSafeMutation(api.users.completeOnboarding);

  const [role, setRole] = useState<"client" | "freelancer">("client");
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [skillsInput, setSkillsInput] = useState("Next.js, TypeScript, Figma");
  const [hourlyRate, setHourlyRate] = useState("75");
  const [bio, setBio] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (clerkUser?.fullName && !name) setName(clerkUser.fullName);
  }, [clerkUser, name]);

  useEffect(() => {
    if (me?.onboarded) {
      if (me.role === "admin") router.replace("/admin");
      else if (me.role === "freelancer") router.replace("/freelancer");
      else router.replace("/client");
    }
  }, [me, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullyConnected) {
      router.push(role === "freelancer" ? "/freelancer" : "/client");
      return;
    }
    setSubmitting(true);
    try {
      const skills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await completeOnboarding({
        role,
        name: name.trim() || "CtrlPass Member",
        headline: headline.trim() || undefined,
        company: company.trim() || undefined,
        location: location.trim() || undefined,
        bio: bio.trim() || undefined,
        skills,
        hourlyRate: role === "freelancer" ? Number(hourlyRate) || 50 : undefined,
      });
      toast.success("Welcome to CtrlPass!", "Your workspace is ready.");
      router.push(role === "freelancer" ? "/freelancer" : "/client");
    } catch (err: any) {
      toast.error("Could not complete setup", err?.message ?? "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <div className="flex gap-2">
            <Link
              href="/freelancer"
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-neutral-300 hover:border-accent-soft hover:text-white"
            >
              Freelancer Hub
            </Link>
            <Link
              href="/client"
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-neutral-300 hover:border-accent-soft hover:text-white"
            >
              Client Hub
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-panel p-6 shadow-ctrl-card sm:p-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-soft">
            Workspace Setup
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            How will you use CtrlPass?
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            Choose your primary workspace. Every account gets real-time messaging,
            escrow protection, and full dashboard controls.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  id: "client" as const,
                  title: "I'm hiring talent",
                  desc: "Post projects, hire vetted freelancers & order services.",
                  icon: Briefcase,
                },
                {
                  id: "freelancer" as const,
                  title: "I'm a freelancer",
                  desc: "Offer services, bid on briefs & get paid securely.",
                  icon: Code2,
                },
              ].map((opt) => {
                const selected = role === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-5 text-left transition-all",
                      selected
                        ? "border-accent bg-accent/15 shadow-ctrl-glow"
                        : "border-white/10 bg-surface hover:border-white/25",
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-accent-soft">
                        <Icon className="h-5 w-5" />
                      </span>
                      {selected && (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="mt-4 font-display text-lg font-bold text-white">
                      {opt.title}
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                  Full Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                  Location
                </label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
                />
              </div>
            </div>

            {role === "freelancer" ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                      Professional Headline
                    </label>
                    <input
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g. Senior Next.js & Design Engineer"
                      className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                      Rate (₹/hr)
                    </label>
                    <input
                      type="number"
                      min={5}
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white focus:border-accent-soft focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                    Top Skills (comma separated)
                  </label>
                  <input
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    placeholder="Next.js, TypeScript, Figma, AI Agents"
                    className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                  Company / Brand Name
                </label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell clients or freelancers a bit about your goals…"
                className="w-full resize-none rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-accent-soft focus:outline-none"
              />
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              Enter {role === "freelancer" ? "Freelancer" : "Client"} Workspace
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
