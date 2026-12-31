import type { LucideIcon } from "lucide-react";

export type ProjectCategory =
  | "Websites"
  | "SaaS"
  | "E-commerce"
  | "Brand"
  | "Interactive"
  | "3D";

export interface ProjectResult {
  value: string;
  label: string;
}

export interface Project {
  title: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  client: string;
  industry: string;
  year: string;
  timeline: string;
  services: string[];
  technologies: string[];
  coverImage: string;
  gallery: string[];
  summary: string;
  challenge: string;
  strategy: string;
  designDirection: string;
  development: string;
  results: ProjectResult[];
  liveUrl?: string;
  featured: boolean;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  name: string;
  slug: string;
  icon: string; // lucide icon key, mapped in components/icons.ts
  shortDescription: string;
  description: string;
  problem: string;
  approach: string[];
  deliverables: string[];
  technologies: string[];
  examples: string[]; // project slugs
  faq: ServiceFaq[];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
}

export interface ProcessStep {
  index: string;
  title: string;
  tagline: string;
  points: string[];
  duration: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  initials: string;
  socials: { label: string; href: string }[];
}

export interface NavItem {
  label: string;
  href: string;
}

export type IconMap = Record<string, LucideIcon>;
