import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import ProjectWizard from "@/components/forms/ProjectWizard";

export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Tell CtrlPass about your business, project and goals through a short guided brief. We reply within one business day.",
  alternates: { canonical: "/start-project" },
};

export default function StartProjectPage() {
  return (
    <>
      <PageHero
        eyebrow="Start a Project"
        title="LET'S BUILD"
        titleOutlined="IT."
        copy="A short, structured brief — seven steps, about three minutes. Everything you enter helps us come back with something sharper than a form reply."
      />
      <ProjectWizard />
    </>
  );
}
