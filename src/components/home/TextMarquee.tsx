import { Asterisk } from "lucide-react";
import { cn } from "@/lib/utils";

const WORDS = ["CTRLPASS", "DIGITAL STUDIO", "WEB DESIGN", "DEVELOPMENT", "INTERACTIVE", "3D"];

const styles = [
  "text-white",
  "text-outline-faint",
  "text-accent",
  "text-white",
  "text-outline-faint",
  "text-accent",
];

/**
 * Text marquee — giant alternating solid/outline/accent words drifting
 * continuously. The track is duplicated for a seamless loop and contained
 * inside an overflow-hidden section: the document never gets wider.
 */
export default function TextMarquee() {
  return (
    <section
      aria-label="CtrlPass disciplines"
      className="overflow-hidden border-t border-white/10 bg-ink py-20 md:py-24"
    >
      <div className="mask-fade-x">
        <div className="animate-marquee flex w-max flex-nowrap items-center gap-10 pr-10 hover:[animation-play-state:paused]">
          {[0, 1].map((half) => (
            <div
              key={half}
              aria-hidden={half === 1}
              className="flex flex-shrink-0 items-center gap-10"
            >
              {WORDS.map((word, i) => (
                <span key={i} className="flex flex-shrink-0 items-center gap-10">
                  <span
                    className={cn(
                      "whitespace-nowrap text-5xl font-black uppercase tracking-tighter md:text-7xl",
                      styles[i % styles.length],
                    )}
                  >
                    {word}
                  </span>
                  <Asterisk
                    aria-hidden
                    size={40}
                    strokeWidth={1.5}
                    className="flex-shrink-0 text-accent"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
