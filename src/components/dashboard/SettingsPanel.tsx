"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPanel({
  showPortfolio = false,
}: {
  showPortfolio?: boolean;
}) {
  const toast = useToast();
  const me = useSafeQuery<any>(api.users.me, {});
  const updateProfile = useSafeMutation(api.users.updateProfile);
  const addPortfolio = useSafeMutation(api.users.addPortfolioItem);
  const removePortfolio = useSafeMutation(api.users.removePortfolioItem);

  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [availability, setAvailability] = useState<"available" | "busy" | "offline">("available");
  const [skills, setSkills] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const [pTitle, setPTitle] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImage, setPImage] = useState("");

  useEffect(() => {
    if (!me) return;
    setName(me.name ?? "");
    setHeadline(me.headline ?? "");
    setCompany(me.company ?? "");
    setLocation(me.location ?? "");
    setHourlyRate(me.hourlyRate ? String(me.hourlyRate) : "");
    setAvailability(me.availability ?? "available");
    setSkills((me.skills ?? []).join(", "));
    setBio(me.bio ?? "");
  }, [me]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        headline: headline.trim(),
        company: company.trim(),
        location: location.trim(),
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
        availability,
        skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        bio: bio.trim(),
      });
      toast.success("Profile updated", "Changes are live across CtrlPass.");
    } catch (err: any) {
      toast.error("Save failed", err?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddPortfolio = async (e: FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pImage.trim()) return;
    try {
      await addPortfolio({
        title: pTitle.trim(),
        description: pDesc.trim(),
        imageUrl: pImage.trim(),
        tags: [],
      });
      setPTitle("");
      setPDesc("");
      setPImage("");
      toast.success("Portfolio item added");
    } catch (err: any) {
      toast.error("Could not add item", err?.message);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8"
      >
        <h2 className="font-display text-2xl font-bold text-white">
          Profile &amp; Account Settings
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Display Name">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Headline / Title">
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Company">
            <input value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Location">
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Hourly Rate (₹)">
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Availability">
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as any)}
              className={inputCls}
            >
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="offline">Offline</option>
            </select>
          </Field>
        </div>
        <Field label="Skills (comma separated)">
          <input value={skills} onChange={(e) => setSkills(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Bio">
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Button type="submit" loading={saving}>
          Save Profile Changes
        </Button>
      </form>

      {showPortfolio && (
        <div className="space-y-6 rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Portfolio Showcase
          </h2>
          <form onSubmit={handleAddPortfolio} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Project title"
              className={inputCls}
            />
            <input
              value={pImage}
              onChange={(e) => setPImage(e.target.value)}
              placeholder="Image URL (https://…)"
              className={inputCls}
            />
            <input
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Short description"
              className={inputCls}
            />
            <Button type="submit" variant="secondary" className="sm:w-fit">
              <Plus className="h-4 w-4" /> Add Portfolio Item
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(me?.portfolio ?? []).map((item: any) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-surface"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex items-start justify-between gap-2 p-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-400">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePortfolio({ id: item.id })}
                    className="rounded-lg p-2 text-neutral-400 hover:bg-red-500/15 hover:text-red-400"
                    aria-label="Remove portfolio item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
        {label}
      </label>
      {children}
    </div>
  );
}
