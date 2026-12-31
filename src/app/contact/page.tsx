import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/motion/Reveal";
import ContactForm from "@/components/forms/ContactForm";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Talk to CtrlPass about your website, product or interactive experience. We reply within one business day.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="SAY"
        titleOutlined="HELLO."
        copy="Quick question, big idea, or something in between — this reaches us directly."
      />

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-16 px-4 pb-32 md:px-12 lg:grid-cols-[1fr_1.5fr]">
        <div className="flex flex-col gap-10">
          <Reveal y={24}>
            <div>
              <p className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
                <Mail size={16} /> Email
              </p>
              <a
                href={`mailto:${site.email}`}
                className="text-2xl font-light text-white transition-colors hover:text-accent-soft"
              >
                {site.email}
              </a>
            </div>
          </Reveal>
          <Reveal y={24} delay={0.05}>
            <div>
              <p className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
                <MapPin size={16} /> Location
              </p>
              <p className="text-2xl font-light text-white">{site.location}</p>
            </div>
          </Reveal>
          <Reveal y={24} delay={0.1}>
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
                Social
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {site.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-mono text-xs uppercase tracking-[0.2em] text-gray-400 transition-colors hover:text-accent-soft"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal y={24} delay={0.15}>
            <p className="max-w-sm border-l border-accent/30 pl-5 text-sm font-light leading-relaxed text-gray-500">
              Have a detailed brief with files and budgets? The structured
              route is faster:{" "}
              <a
                href="/start-project"
                className="text-accent-soft transition-colors hover:text-accent-soft"
              >
                Start a Project →
              </a>
            </p>
          </Reveal>
        </div>

        <Reveal y={40} delay={0.1}>
          <div className="rounded-[2rem] border border-white/10 bg-panel p-8 md:p-10">
            <ContactForm />
          </div>
        </Reveal>
      </section>
    </>
  );
}
