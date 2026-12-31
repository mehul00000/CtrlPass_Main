import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MarketplaceHero from "@/components/marketplace/MarketplaceHero";
import LiveWebsitesShowcase from "@/components/marketplace/LiveWebsitesShowcase";
import HowItWorksSection from "@/components/marketplace/HowItWorksSection";
import TestimonialsSection from "@/components/marketplace/TestimonialsSection";
import FaqSection from "@/components/marketplace/FaqSection";

export default function HomePage() {
  return (
    <>
      <MarketplaceHero />
      <LiveWebsitesShowcase />
      <HowItWorksSection />
      <TestimonialsSection />
      <FaqSection />

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t border-white/10 bg-ink px-6 py-28 text-center lg:py-36">
        <div
          aria-hidden
          className="grid-bg pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(205,28,24,0.32),transparent_62%)]"
        />
        <div className="relative z-10 mx-auto max-w-4xl">
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
            Ready to Ship?
          </p>
          <h2 className="font-display text-4xl font-bold uppercase leading-[0.92] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Build your next{" "}
            <span className="text-outline-accent">big thing</span> on CtrlPass.
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-base text-neutral-300">
            Post a project brief in two minutes or launch your freelance service
            catalog with zero upfront fees.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
            >
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore/services"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-accent-soft hover:text-ink"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
