import { cn } from "@/lib/utils";
import Reveal from "@/components/motion/Reveal";
import SplitTextReveal from "@/components/motion/SplitTextReveal";

interface SectionHeadingProps {
  index: string;
  label: string;
  /** First line — rendered solid white with a character reveal. */
  title: string;
  /** Optional second line — rendered with an outline stroke. */
  titleOutlined?: string;
  className?: string;
  align?: "left" | "center";
}

/** Numbered eyebrow + giant editorial heading, consistent across sections. */
export default function SectionHeading({
  index,
  label,
  title,
  titleOutlined,
  className,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "items-start",
        className,
      )}
    >
      <Reveal y={24}>
        <div className="flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
          {index} — {label}
        </div>
      </Reveal>
      <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white lg:text-8xl">
        <span className="block">
          <SplitTextReveal text={title} />
        </span>
        {titleOutlined && (
          <span className="text-outline block">
            <SplitTextReveal text={titleOutlined} delay={0.15} />
          </span>
        )}
      </h2>
    </div>
  );
}
