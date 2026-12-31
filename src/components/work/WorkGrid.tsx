"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { projectCategories, projects } from "@/data/projects";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Work grid with category filtering (PRD §14). Categories map to project
 * data; "Interactive" is satisfied by the 3D/SaaS interactive projects.
 */
export default function WorkGrid() {
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    if (category === "All") return projects;
    if (category === "Interactive")
      return projects.filter(
        (p) => p.category === "Interactive" || p.category === "3D",
      );
    return projects.filter((p) => p.category === category);
  }, [category]);

  return (
    <section className="bg-ink px-4 pb-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Filters */}
        <div className="mb-14 flex flex-wrap gap-3">
          {projectCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                track("CTA_CLICK", { filter: cat, context: "work" });
              }}
              aria-pressed={category === cat}
              className={cn(
                "rounded-full border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors",
                category === cat
                  ? "border-accent bg-accent/10 text-accent-soft"
                  : "border-white/15 text-gray-400 hover:border-white/40 hover:text-white",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.article
                key={project.slug}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/work/${project.slug}`}
                  onClick={() =>
                    track("PROJECT_VIEW", { project: project.slug })
                  }
                  data-cursor
                  className="group block overflow-hidden rounded-[2rem] border border-white/10"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={project.coverImage}
                      alt={`${project.title} — ${project.category} project`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute right-6 top-6 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full border border-white/30 bg-black/40 opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight size={18} className="text-accent-soft" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-7">
                      <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-soft">
                        {project.category} — {project.year}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
                        {project.technologies[0]}
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-white/10 bg-panel p-7">
                    <h2 className="text-2xl font-black uppercase tracking-tighter text-white transition-colors group-hover:text-accent-soft md:text-3xl">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-sm font-light leading-relaxed text-gray-400">
                      {project.description}
                    </p>
                    <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                      View Case Study →
                    </p>
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="rounded-[2rem] border border-white/10 p-16 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-gray-500">
              No projects in this category yet — check back soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
