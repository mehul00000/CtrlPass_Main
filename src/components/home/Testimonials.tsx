import Reveal from "@/components/motion/Reveal";
import { testimonials } from "@/data/testimonials";

/**
 * Testimonials — mono-meta quote cards with monogram avatars.
 */
export default function Testimonials() {
  return (
    <section className="border-t border-white/10 bg-ink px-4 py-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal y={24}>
              <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
                07 — Client Signal
              </div>
            </Reveal>
            <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
              <Reveal y={60} className="block">
                What clients
              </Reveal>
              <span className="text-accent">
                <Reveal y={60} delay={0.1} className="block">
                  report back
                </Reveal>
              </span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((testimonial, i) => (
            <Reveal key={testimonial.name} y={40} delay={i * 0.06}>
              <figure className="flex h-full flex-col justify-between rounded-[2rem] border border-white/10 bg-panel p-8 transition-colors duration-300 hover:border-accent/40 md:p-10">
                <blockquote className="text-lg font-light leading-relaxed text-gray-300 md:text-xl">
                  <span className="mr-2 text-2xl text-accent">“</span>
                  {testimonial.quote}
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-accent-soft">
                    {testimonial.initials}
                  </span>
                  <div>
                    <div className="text-sm font-bold uppercase tracking-wide text-white">
                      {testimonial.name}
                    </div>
                    <div className="font-mono text-xs uppercase tracking-[0.15em] text-gray-500">
                      {testimonial.role} — {testimonial.company}
                    </div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
