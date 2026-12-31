import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms covering the use of the CtrlPass website and engagement of CtrlPass services.",
  alternates: { canonical: "/terms" },
};

const sections = [
  {
    title: "1. Website usage",
    body: `This website is provided by CtrlPass for information about our services. You may browse, share and reference it freely; you may not misuse it, attempt to breach it, or scrape it in ways that degrade the service.`,
  },
  {
    title: "2. Project requests",
    body: `Submitting a project brief through this website is an enquiry, not a contract. A project begins only after a written proposal is accepted by both parties.`,
  },
  {
    title: "3. Scope and deliverables",
    body: `Every engagement is defined by a written scope: deliverables, timeline and price. Work outside that scope is estimated and agreed separately before it begins.`,
  },
  {
    title: "4. Payments",
    body: `Projects are invoiced per the agreed payment schedule in the proposal or agreement. Deposits secure capacity and are generally non-refundable once work has started, unless otherwise agreed in writing.`,
  },
  {
    title: "5. Intellectual property",
    body: `Upon full payment, you own the final deliverables produced for your project. CtrlPass retains the right to display completed work in its portfolio unless otherwise agreed. Pre-existing tools, frameworks and internal systems remain CtrlPass property.`,
  },
  {
    title: "6. Third-party services",
    body: `Projects may rely on third-party services (hosting, CMS, payment gateways, email providers). Their terms and availability are outside our control, and we will flag them during planning.`,
  },
  {
    title: "7. Liability",
    body: `To the maximum extent permitted by law, CtrlPass is not liable for indirect or consequential losses. Our total liability for any engagement is limited to the fees paid for that engagement.`,
  },
  {
    title: "8. Termination",
    body: `Either party may end an engagement with written notice. Work completed to the termination date remains payable; deliverables paid for are handed over.`,
  },
  {
    title: "9. Contact",
    body: `Questions about these terms: ${site.email}. Last updated October 2026.`,
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="TERMS OF"
        titleOutlined="SERVICE"
        copy="The short version of how we work together."
      />
      <section className="mx-auto max-w-3xl px-4 pb-32 md:px-12">
        <div className="flex flex-col gap-10">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="mb-3 text-xl font-black uppercase tracking-tight text-white">
                {section.title}
              </h2>
              <p className="font-light leading-relaxed text-gray-400">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
