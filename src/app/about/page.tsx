import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/motion/Reveal";
import { capabilities, team } from "@/data/team";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "About — Small Team. Big Digital Experiences.",
  description:
    "CtrlPass is a compact digital studio designing and engineering websites, products and interactive experiences for ambitious brands.",
  alternates: { canonical: "/about" },
};

const beliefs = [
  {
    title: "The website is the proof",
    copy: "We don't talk about good design — we demonstrate it. Every CtrlPass build is the portfolio.",
  },
  {
    title: "Design and engineering are one discipline",
    copy: "Handoffs create games of telephone. Our designers and engineers work in the same system, on the same schedule.",
  },
  {
    title: "Performance is respect",
    copy: "A slow website wastes the most valuable thing your visitor owns. We build fast as a matter of principle.",
  },
];

const howWeWork = [
  "One senior team — no account-manager telephone game.",
  "Weekly demos of real, working software.",
  "Direct channel to the people doing the work.",
  "Transparent scope, honest timelines, no surprise invoices.",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="SMALL TEAM."
        titleOutlined="BIG EXPERIENCES."
        copy="CtrlPass is a compact digital studio that designs and develops websites and digital experiences for businesses, startups, creators and brands."
      />

      {/* Who we are */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-16 px-4 pb-24 md:px-12 lg:grid-cols-2">
        <Reveal y={40}>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
            Who We Are
          </p>
          <p className="text-xl font-light leading-relaxed text-gray-300">
            A senior team that deliberately stayed small. Between us we&apos;ve
            shipped work for SaaS platforms, fashion houses, manufacturers and
            publishers — and we&apos;ve turned down more projects than
            we&apos;ve taken, so the ones we accept get our full attention.
          </p>
        </Reveal>
        <Reveal y={40} delay={0.1}>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
            What We Believe
          </p>
          <div className="flex flex-col gap-6">
            {beliefs.map((belief) => (
              <div
                key={belief.title}
                className="rounded-2xl border border-white/10 bg-panel p-6"
              >
                <h3 className="text-lg font-black uppercase tracking-tight text-white">
                  {belief.title}
                </h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-gray-400">
                  {belief.copy}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* How we work */}
      <section className="border-y border-white/10 bg-panel px-4 py-24 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 lg:grid-cols-[1fr_1.4fr]">
          <Reveal y={40}>
            <p className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
              How We Work
            </p>
            <h2 className="text-4xl font-black uppercase tracking-tighter text-white md:text-5xl">
              Collaboration without friction
            </h2>
          </Reveal>
          <ul className="flex flex-col justify-center gap-4">
            {howWeWork.map((item, i) => (
              <Reveal key={item} y={24} delay={i * 0.06}>
                <li className="flex items-start gap-4 border-b border-white/10 pb-4 text-lg font-light text-gray-300">
                  <span className="mt-1.5 font-mono text-xs text-accent">
                    0{i + 1}
                  </span>
                  {item}
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Capabilities */}
      <section className="px-4 py-24 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal y={24}>
            <p className="mb-10 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
              Capabilities
            </p>
          </Reveal>
          <div className="flex flex-wrap gap-4">
            {capabilities.map((capability, i) => (
              <Reveal key={capability} y={24} delay={i * 0.04}>
                <span className="rounded-full border border-white/15 px-8 py-4 font-mono text-sm uppercase tracking-[0.2em] text-gray-300 transition-colors hover:border-accent/50 hover:text-accent-soft">
                  {capability}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-white/10 px-4 py-24 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal y={24}>
            <p className="mb-12 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
              The Team
            </p>
          </Reveal>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {team.map((member, i) => (
              <Reveal key={member.name} y={40} delay={i * 0.08}>
                <article className="group h-full rounded-[2rem] border border-white/10 bg-panel p-8 transition-colors hover:border-accent/40">
                  <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-xl font-black tracking-wider text-accent-soft">
                    {member.initials}
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-white">
                    {member.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-accent">
                    {member.role}
                  </p>
                  <p className="mt-4 text-sm font-light leading-relaxed text-gray-400">
                    {member.bio}
                  </p>
                  <div className="mt-6 flex gap-4">
                    {member.socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="font-mono text-[10px] uppercase tracking-[0.2em] text-gray-500 transition-colors hover:text-accent-soft"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact strip */}
      <section className="border-t border-white/10 px-4 py-24 text-center md:px-12">
        <Reveal y={24}>
          <p className="text-xl font-light text-gray-400">
            Want the full picture? Email us directly at{" "}
            <a
              href={`mailto:${site.email}`}
              className="font-mono text-accent-soft transition-colors hover:text-accent-soft"
            >
              {site.email}
            </a>
          </p>
        </Reveal>
      </section>
    </>
  );
}
