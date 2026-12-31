import SplitTextReveal from "@/components/motion/SplitTextReveal";
import Reveal from "@/components/motion/Reveal";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  titleOutlined?: string;
  copy?: string;
  children?: React.ReactNode;
}

/** Shared inner-page hero: mono eyebrow, giant reveal headline, lede copy. */
export default function PageHero({
  eyebrow,
  title,
  titleOutlined,
  copy,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-ink px-4 pb-24 pt-40 md:px-12 md:pb-32 md:pt-48">
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0 opacity-50"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-accent-deep/25 via-transparent to-transparent"
      />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Reveal y={24}>
          <p className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
            {eyebrow}
          </p>
        </Reveal>
        <h1 className="font-black uppercase leading-[0.88] tracking-tighter">
          <span className="block text-[clamp(2.6rem,8vw,7rem)] text-white">
            <SplitTextReveal text={title} scrub />
          </span>
          {titleOutlined && (
            <span className="block text-[clamp(2.6rem,8vw,7rem)]">
              <span className="text-outline">
                <SplitTextReveal text={titleOutlined} delay={0.2} scrub />
              </span>
            </span>
          )}
        </h1>
        {copy && (
          <Reveal y={24} delay={0.3}>
            <p className="mt-8 max-w-xl text-lg font-light leading-relaxed text-gray-400">
              {copy}
            </p>
          </Reveal>
        )}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
