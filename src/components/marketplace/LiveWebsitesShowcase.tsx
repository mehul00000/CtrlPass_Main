"use client";

import { ArrowUpRight } from "lucide-react";

interface ShowcaseWebsite {
  name: string;
  url: string;
  image: string;
  tag: string;
}

const WEBSITES: ShowcaseWebsite[] = [
  { name: "Xebure", url: "https://xebure.netlify.app/", image: "/previews/xebure.png", tag: "Studio" },
  { name: "CtrlPass", url: "https://ctrlpass.in/", image: "/previews/ctrlpass.png?v=3", tag: "Streaming" },
  { name: "StoreSaree", url: "https://storesaree.netlify.app/", image: "/previews/storesaree.png", tag: "E-Commerce" },
  { name: "Cafe Tempe", url: "https://cafetempe.netlify.app/", image: "/previews/cafetempe.png?v=2", tag: "Hospitality" },
  { name: "Lips Brand", url: "https://lipsbrand.netlify.app/", image: "/previews/lipsbrand.png", tag: "Brand" },
  { name: "Gumberi", url: "https://gumberi.netlify.app/", image: "/previews/gumberi.png", tag: "Web App" },
  { name: "CupTwoEat", url: "https://cuptwoeat.netlify.app/", image: "/previews/cuptwoeat.png", tag: "Food & Cafe" },
  { name: "BorrowCircle", url: "https://borrowcircle.netlify.app/", image: "/previews/borrowcircle.png", tag: "Platform" },
];

/**
 * Displays the captured front-page image of each website inside sleek cards.
 * Raw URLs are intentionally not rendered as text; tapping any card opens the
 * full website in a new browser tab.
 */
export default function LiveWebsitesShowcase() {
  return (
    <section
      id="websites"
      className="relative border-t border-white/10 bg-ink py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-soft" />
              01 — Our Websites
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Live Frontpages
            </h2>
            <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
          </div>
          <p className="max-w-sm text-sm text-neutral-400">
            Select any website preview below to open the full experience in a
            new tab.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WEBSITES.map((site) => (
            <a
              key={site.name}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${site.name} in a new tab`}
              className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel shadow-ctrl-card transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-soft/50 hover:shadow-ctrl-hover focus-visible:outline-2 focus-visible:outline-accent-soft"
            >
              {/* Captured front-page image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                <img
                  src={site.image}
                  alt={`${site.name} front page`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                {/* Subtle gradient scrim for crisp badge legibility */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/25 transition-opacity duration-300 group-hover:opacity-80"
                />
                {/* Floating open indicator */}
                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-ink/80 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-accent-soft group-hover:bg-accent">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/80 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-accent-soft backdrop-blur-md">
                  {site.tag}
                </span>
              </div>

              {/* Minimal card footer — name only, no URL */}
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-accent-soft">
                  {site.name}
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 transition-colors group-hover:text-accent-soft">
                  Open Site
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
