import HowItWorksSection from "@/components/marketplace/HowItWorksSection";
import FaqSection from "@/components/marketplace/FaqSection";

export default function HowItWorksPage() {
  return (
    <div className="pt-20">
      <div className="mx-auto max-w-[1440px] px-6 pb-8 pt-16 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
          Playbook
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-6xl">
          How CtrlPass <span className="text-accent">Works</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base text-neutral-300">
          Whether you are ordering a fixed-price service package or hiring for a
          multi-milestone product build, every step is protected and real-time.
        </p>
      </div>
      <HowItWorksSection />
      <FaqSection />
    </div>
  );
}
