import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How CtrlPass collects, uses, stores and protects the information you share through this website.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    title: "1. What we collect",
    body: `When you start a project or contact us, we collect the information you provide: name, company, email, phone number, project details, references and any files you upload. We collect nothing else — no ad tracking profiles, no third-party pixels by default, no data from sources you haven't seen.`,
  },
  {
    title: "2. Why we collect it",
    body: `Your information is used only to respond to your enquiry: reviewing requirements, contacting you, preparing proposals and delivering the project. We do not sell, rent or share your information with advertisers.`,
  },
  {
    title: "3. Where it is stored",
    body: `Submissions are stored in our secured application database and file storage. Access is limited to the CtrlPass team. Uploaded files are stored with generated, non-guessable keys and validated for type and size before acceptance.`,
  },
  {
    title: "4. Third-party services",
    body: `We use a transactional email provider to send your confirmation and our internal notifications, and may use privacy-respecting analytics to understand aggregate usage. Analytics never receive your project descriptions, phone number or files.`,
  },
  {
    title: "5. Retention",
    body: `We keep enquiry records only as long as they serve the business relationship or legal obligations. You can request deletion of your data at any time.`,
  },
  {
    title: "6. Your rights",
    body: `You may request a copy, correction or deletion of your personal data by emailing ${site.email}. We respond to all requests within a reasonable timeframe.`,
  },
  {
    title: "7. Security",
    body: `We apply defense-in-depth: server-side validation on every submission, rate limiting, spam protection, HTTPS-only transport, HTTP-only session cookies for internal tools and least-privilege access to data stores.`,
  },
  {
    title: "8. Changes",
    body: `If this policy changes materially, we will update this page and note the revision date. This policy was last updated in October 2026.`,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="PRIVACY"
        titleOutlined="POLICY"
        copy="Plain language, accurate to the actual implementation."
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
