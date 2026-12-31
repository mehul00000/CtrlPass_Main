import type { NavItem } from "@/types";

export const navigation: NavItem[] = [
  { label: "Services", href: "/explore/services" },
  { label: "Freelancers", href: "/explore/freelancers" },
  { label: "Projects", href: "/explore/projects" },
  { label: "Categories", href: "/categories" },
  { label: "How It Works", href: "/how-it-works" },
];

export const footerColumns = [
  {
    heading: "Marketplace",
    links: [
      { label: "Explore Services", href: "/explore/services" },
      { label: "Find Freelancers", href: "/explore/freelancers" },
      { label: "Find Projects", href: "/explore/projects" },
      { label: "Browse Categories", href: "/categories" },
      { label: "Post a Project", href: "/client/projects/new" },
    ],
  },
  {
    heading: "Workspaces",
    links: [
      { label: "Freelancer Dashboard", href: "/freelancer" },
      { label: "Client Dashboard", href: "/client" },
      { label: "Onboarding", href: "/onboarding" },
      { label: "How It Works", href: "/how-it-works" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "About CtrlPass", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
] as const;
