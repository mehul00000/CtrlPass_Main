import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import WorkGrid from "@/components/work/WorkGrid";

export const metadata: Metadata = {
  title: "Work — Selected Projects & Case Studies",
  description:
    "Selected websites, SaaS platforms, e-commerce experiences and 3D builds designed and developed by CtrlPass.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="01 — Work"
        title="SELECTED"
        titleOutlined="WORK"
        copy="Every project here shipped to production and moved a real metric. Filter by discipline, open a case study, judge us on evidence."
      />
      <WorkGrid />
    </>
  );
}
