import type { TeamMember } from "@/types";

export const capabilities = [
  "Strategy",
  "UX",
  "UI",
  "Development",
  "Motion",
  "3D",
  "Performance",
  "SEO",
] as const;

export const team: TeamMember[] = [
  {
    name: "Arjun Mehta",
    role: "Founder & Creative Director",
    bio: "Fifteen years designing digital products for startups and studios. Sets the bar for every pixel that leaves CtrlPass.",
    initials: "AM",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/ctrlpass" },
      { label: "Dribbble", href: "https://dribbble.com/ctrlpass" },
    ],
  },
  {
    name: "Diya Kapoor",
    role: "Design Lead",
    bio: "Systems thinker with a typographer's eye. Turns strategy into interface languages that scale across a product.",
    initials: "DK",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/ctrlpass" },
      { label: "Instagram", href: "https://instagram.com/ctrlpass" },
    ],
  },
  {
    name: "Rohan Iyer",
    role: "Engineering Lead",
    bio: "Performance obsessive. Builds the kind of front-ends that score green on mid-range Androids, not just studio laptops.",
    initials: "RI",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/ctrlpass" },
      { label: "X", href: "https://x.com/ctrlpass" },
    ],
  },
];
