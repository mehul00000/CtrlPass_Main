"use client";

import { ArrowUpRight } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeQuery } from "@/lib/backend";

const PREVIEW_IMAGES: Record<string, string> = {
  "xebure-live": "/previews/xebure.png",
  "ctrlpass-live": "/previews/ctrlpass.png?v=3",
  "storesaree-live": "/previews/storesaree.png",
  "cafetempe-live": "/previews/cafetempe.png?v=2",
  "lipsbrand-live": "/previews/lipsbrand.png",
  "gumberi-live": "/previews/gumberi.png",
  "cuptwoeat-live": "/previews/cuptwoeat.png",
  "borrowcircle-live": "/previews/borrowcircle.png",
};

function getDisplayName(title: string): string {
  return title.split("—")[0].split("-")[0].trim();
}

function getPreviewImage(project: any): string {
  if (PREVIEW_IMAGES[project.slug]) return PREVIEW_IMAGES[project.slug];
  const imgAtt = project.attachments?.find((a: any) =>
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(a.url ?? ""),
  );
  if (imgAtt?.url) return imgAtt.url;
  return "/brand/ctrlpass-logo.jpg";
}

/**
 * Real-time Live Frontpages showcase subscribed directly to Convex
 * (`api.projects.list` with `status: "completed"`).
 * Any project added, edited, renamed, or deleted in the backend or Admin Panel
 * updates this homepage grid instantly without a page refresh.
 */
export default function LiveWebsitesShowcase() {
  const liveProjects = useSafeQuery<any[]>(api.projects.list, {
    status: "completed",
  });

  if (liveProjects === undefined) {
    return (
      <section
        id="websites"
        className="relative border-t border-white/10 bg-ink py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-60 animate-pulse rounded-[1.5rem] border border-white/10 bg-panel"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (liveProjects.length === 0) {
    return null;
  }

  return (
    <section
      id="websites"
      className="relative border-t border-white/10 bg-ink py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-soft" />
              01 — Our Websites
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Live Frontpages
            </h2>
            <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
          </div>
          <p className="max-w-sm text-sm text-neutral-400">
            Synced live with your completed projects. Select any preview to open
            the full website in a new tab.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {liveProjects.map((project) => {
            const liveUrl =
              project.attachments?.find((a: any) =>
                /^https?:\/\//i.test(a.url ?? ""),
              )?.url ?? `/projects/${project.slug}`;
            const isExternal = /^https?:\/\//i.test(liveUrl);
            const displayName = getDisplayName(project.title);
            const image = getPreviewImage(project);

            return (
              <a
                key={project._id}
                href={liveUrl}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                aria-label={`Open ${displayName} in a new tab`}
                className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel shadow-ctrl-card transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-soft/50 hover:shadow-ctrl-hover focus-visible:outline-2 focus-visible:outline-accent-soft"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                  <img
                    src={image}
                    alt={`${displayName} front page`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/25 transition-opacity duration-300 group-hover:opacity-80"
                  />
                  <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-ink/80 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-accent-soft group-hover:bg-accent">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/80 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-accent-soft backdrop-blur-md">
                    {project.categoryName}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                  <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-accent-soft">
                    {displayName}
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 transition-colors group-hover:text-accent-soft">
                    Open Site
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
