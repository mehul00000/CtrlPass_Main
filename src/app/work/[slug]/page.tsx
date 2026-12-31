import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, getNextProject, projects } from "@/data/projects";
import CtaButton from "@/components/ui/CtaButton";
import Reveal from "@/components/motion/Reveal";
import SplitTextReveal from "@/components/motion/SplitTextReveal";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} — ${project.category} Case Study`,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — CtrlPass Case Study`,
      description: project.description,
      images: [{ url: project.coverImage }],
    },
  };
}

const sections = [
  { key: "challenge", label: "The Challenge" },
  { key: "strategy", label: "The Strategy" },
  { key: "designDirection", label: "Design Direction" },
  { key: "development", label: "Development" },
] as const;

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);

  return (
    <article className="bg-ink">
      {/* Hero */}
      <header className="relative overflow-hidden px-4 pb-20 pt-40 md:px-12 md:pt-48">
        <div
          aria-hidden
          className="grid-bg pointer-events-none absolute inset-0 opacity-40"
        />
        <div className="relative z-10 mx-auto max-w-7xl">
          <Reveal y={24}>
            <Link
              href="/work"
              className="mb-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-gray-500 transition-colors hover:text-accent-soft"
            >
              <ArrowLeft size={14} /> All Work
            </Link>
          </Reveal>
          <div className="mb-8 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
            <span className="rounded-full border border-accent/40 px-3 py-1">
              {project.category}
            </span>
            <span className="text-white/40">{project.year}</span>
          </div>
          <h1 className="text-[clamp(2.6rem,8vw,7.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
            <SplitTextReveal text={project.title} scrub />
          </h1>
          <Reveal y={24} delay={0.3}>
            <p className="mt-8 max-w-2xl text-lg font-light leading-relaxed text-gray-400">
              {project.summary}
            </p>
          </Reveal>
        </div>
      </header>

      {/* Cover image */}
      <Reveal y={60} className="mx-auto max-w-7xl px-4 md:px-12">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] border border-white/10">
          <Image
            src={project.coverImage}
            alt={`${project.title} hero visual`}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </div>
      </Reveal>

      {/* Metadata */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-12">
        <dl className="grid grid-cols-2 gap-8 border-y border-white/10 py-10 md:grid-cols-3 lg:grid-cols-6">
          {[
            ["Client", project.client],
            ["Industry", project.industry],
            ["Services", project.services.join(", ")],
            ["Year", project.year],
            ["Timeline", project.timeline],
            ["Technology", project.technologies.join(", ")],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-gray-600">
                {label}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-gray-300">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Narrative sections */}
      <div className="mx-auto flex max-w-7xl flex-col gap-24 px-4 pb-24 md:px-12">
        {sections.map((section, i) => (
          <section key={section.key} className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_2fr]">
            <Reveal y={24}>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
                {String(i + 1).padStart(2, "0")} — {section.label}
              </p>
            </Reveal>
            <Reveal y={40} delay={0.1}>
              <p className="text-xl font-light leading-relaxed text-gray-300 md:text-2xl">
                {project[section.key]}
              </p>
            </Reveal>
          </section>
        ))}
      </div>

      {/* Results */}
      <section className="border-y border-white/10 bg-panel px-4 py-24 md:px-12">
        <div className="mx-auto max-w-7xl">
          <Reveal y={24}>
            <p className="mb-12 font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
              Results
            </p>
          </Reveal>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {project.results.map((result, i) => (
              <Reveal key={result.label} y={40} delay={i * 0.08}>
                <div className="text-center">
                  <div className="text-6xl font-black tracking-tighter text-accent md:text-7xl">
                    {result.value}
                  </div>
                  <div className="mt-3 font-mono text-xs uppercase tracking-[0.25em] text-gray-400">
                    {result.label}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-24 md:px-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {project.gallery.map((image, i) => (
            <Reveal key={image} y={40} delay={i * 0.06}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10">
                <Image
                  src={image}
                  alt={`${project.title} gallery image ${i + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </Reveal>
          ))}
        </div>

        {project.liveUrl && (
          <Reveal y={24} className="mt-12 flex justify-center">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group inline-flex items-center gap-3 rounded-full border border-white/25 px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-accent-soft hover:text-accent-soft"
            >
              Visit Live Website
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </Reveal>
        )}
      </section>

      {/* Next project + CTA */}
      <section className="border-t border-white/10">
        <Link
          href={`/work/${next.slug}`}
          data-cursor
          className="group block bg-panel px-4 py-24 text-center transition-colors hover:bg-surface md:px-12"
        >
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-gray-500">
            Next Project
          </p>
          <p className="text-[clamp(2.25rem,10vw,6rem)] font-black uppercase tracking-tighter text-white transition-colors group-hover:text-accent-soft">
            {next.title}
          </p>
        </Link>
        <div className="bg-ink px-4 py-24 text-center md:px-12">
          <p className="mb-8 text-xl font-light text-gray-400">
            Want results like these?
          </p>
          <CtaButton href="/start-project" event="START_PROJECT_CLICK">
            Start a Project
          </CtaButton>
        </div>
      </section>
    </article>
  );
}
