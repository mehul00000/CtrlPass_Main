import type { ProcessStep } from "@/types";

export const processSteps: ProcessStep[] = [
  {
    index: "01",
    title: "Discover",
    tagline: "Understand before we design.",
    points: [
      "Business, audience and goals",
      "Competitor and market review",
      "Requirements and constraints",
      "Success metrics defined together",
    ],
    duration: "Week 1",
  },
  {
    index: "02",
    title: "Strategize",
    tagline: "Turn understanding into a plan.",
    points: [
      "Information architecture",
      "User journeys and narrative",
      "Content plan",
      "Design direction",
    ],
    duration: "Week 1–2",
  },
  {
    index: "03",
    title: "Design",
    tagline: "Craft the experience.",
    points: [
      "Wireframes to high-fidelity UI",
      "Interactive prototype",
      "Design system",
      "Structured feedback rounds",
    ],
    duration: "Week 2–5",
  },
  {
    index: "04",
    title: "Develop",
    tagline: "Build it properly.",
    points: [
      "Frontend and backend",
      "CMS and integrations",
      "Animation and interaction",
      "Performance and accessibility budgets",
    ],
    duration: "Week 5–9",
  },
  {
    index: "05",
    title: "Launch",
    tagline: "Ship, measure, refine.",
    points: [
      "Cross-device testing",
      "SEO and analytics verification",
      "Deployment and monitoring",
      "Post-launch optimization",
    ],
    duration: "Week 9–10",
  },
];
