import Link from "next/link";
import Image from "next/image";
import { projects } from "@/data/projects";

/**
 * Archive — continuous marquee of project covers in the reference's
 * "Endless Loop" style. Cards link straight to their case studies.
 */
export default function ArchiveMarquee() {
  const items = [...projects, ...projects];

  return (
    <section className="overflow-hidden border-t border-white/10 bg-ink py-32">
      <h2 className="mb-16 text-center text-4xl font-black uppercase tracking-[0.15em] text-white/20 md:text-6xl">
        Endless Loop
      </h2>
      <div className="mask-fade-x">
        <div className="animate-marquee flex w-max flex-nowrap gap-8 hover:[animation-play-state:paused]">
          {items.map((project, i) => (
            <Link
              key={`${project.slug}-${i}`}
              href={`/work/${project.slug}`}
              data-cursor
              className="group relative aspect-[4/5] w-[280px] flex-shrink-0 cursor-pointer overflow-hidden rounded-[2rem] border border-white/10 md:w-[420px]"
            >
              <Image
                src={project.coverImage}
                alt={`${project.title} archive preview`}
                width={840}
                height={1050}
                sizes="420px"
                className="h-full w-full object-cover opacity-70 transition-all duration-700 group-hover:scale-110 group-hover:opacity-100"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-7">
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-white">
                  ARCHIVE_{project.slug.slice(0, 6).toUpperCase().padEnd(6, "_")}
                </span>
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-accent/20 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <span className="rounded-full bg-black/50 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white">
                  View Case Study
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
