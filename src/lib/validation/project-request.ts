import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Shared option enums — used by the project wizard and the API.       */
/* Server-side validation always re-runs against these schemas.        */
/* ------------------------------------------------------------------ */

export const PROJECT_TYPES = [
  "BUSINESS_WEBSITE",
  "LANDING_PAGE",
  "PORTFOLIO",
  "SAAS",
  "ECOMMERCE",
  "WEB_APPLICATION",
  "THREE_D_INTERACTIVE",
  "WEBSITE_REDESIGN",
  "OTHER",
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  BUSINESS_WEBSITE: "Business Website",
  LANDING_PAGE: "Landing Page",
  PORTFOLIO: "Portfolio",
  SAAS: "SaaS",
  ECOMMERCE: "E-commerce",
  WEB_APPLICATION: "Web Application",
  THREE_D_INTERACTIVE: "3D / Interactive",
  WEBSITE_REDESIGN: "Website Redesign",
  OTHER: "Other",
};

export const SERVICE_OPTIONS = [
  "UI_UX_DESIGN",
  "FRONTEND_DEVELOPMENT",
  "BACKEND_DEVELOPMENT",
  "CMS",
  "ECOMMERCE",
  "AUTHENTICATION",
  "PAYMENTS",
  "ANIMATIONS",
  "THREE_D",
  "SEO",
  "MAINTENANCE",
] as const;
export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export const SERVICE_OPTION_LABELS: Record<ServiceOption, string> = {
  UI_UX_DESIGN: "UI/UX Design",
  FRONTEND_DEVELOPMENT: "Frontend Development",
  BACKEND_DEVELOPMENT: "Backend Development",
  CMS: "CMS",
  ECOMMERCE: "E-commerce",
  AUTHENTICATION: "Authentication",
  PAYMENTS: "Payments",
  ANIMATIONS: "Animations",
  THREE_D: "3D",
  SEO: "SEO",
  MAINTENANCE: "Maintenance",
};

export const BUDGET_OPTIONS = [
  "20K_50K",
  "50K_1L",
  "1L_2L",
  "2L_5L",
  "5L_PLUS",
  "NOT_SURE",
] as const;
export type BudgetOption = (typeof BUDGET_OPTIONS)[number];

export const BUDGET_LABELS: Record<BudgetOption, string> = {
  "20K_50K": "₹20K – ₹50K",
  "50K_1L": "₹50K – ₹1L",
  "1L_2L": "₹1L – ₹2L",
  "2L_5L": "₹2L – ₹5L",
  "5L_PLUS": "₹5L+",
  NOT_SURE: "Not Sure",
};

export const TIMELINE_OPTIONS = [
  "ASAP",
  "2_4_WEEKS",
  "1_2_MONTHS",
  "2_3_MONTHS",
  "3_PLUS_MONTHS",
  "FLEXIBLE",
] as const;
export type TimelineOption = (typeof TIMELINE_OPTIONS)[number];

export const TIMELINE_LABELS: Record<TimelineOption, string> = {
  ASAP: "ASAP",
  "2_4_WEEKS": "2–4 Weeks",
  "1_2_MONTHS": "1–2 Months",
  "2_3_MONTHS": "2–3 Months",
  "3_PLUS_MONTHS": "3+ Months",
  FLEXIBLE: "Flexible",
};

/* ------------------------------------------------------------------ */
/* URL helper — accepts only http(s) schemes.                          */
/* ------------------------------------------------------------------ */

const httpUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/i.test(v), {
    message: "Enter a valid URL starting with https://",
  });

/* ------------------------------------------------------------------ */
/* Lead schema                                                         */
/* ------------------------------------------------------------------ */

export const projectRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  company: z.string().trim().max(120).default(""),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || /^[+\d][\d\s()-]{5,29}$/.test(v), {
      message: "Please enter a valid phone number.",
    })
    .default(""),
  projectType: z.enum(PROJECT_TYPES, {
    errorMap: () => ({ message: "Please select what you are building." }),
  }),
  services: z
    .array(z.enum(SERVICE_OPTIONS))
    .min(1, "Select at least one service.")
    .max(SERVICE_OPTIONS.length),
  budget: z.enum(BUDGET_OPTIONS, {
    errorMap: () => ({ message: "Please select a budget range." }),
  }),
  timeline: z.enum(TIMELINE_OPTIONS, {
    errorMap: () => ({ message: "Please select a timeline." }),
  }),
  description: z
    .string()
    .trim()
    .min(30, "Tell us a little more — at least 30 characters.")
    .max(4000, "Please keep it under 4000 characters."),
  currentWebsite: httpUrl.default(""),
  references: z.array(httpUrl).max(6).default([]),
  competitors: z.string().trim().max(600).default(""),
  specialRequirements: z.string().trim().max(1000).default(""),
});

export type ProjectRequestInput = z.infer<typeof projectRequestSchema>;

/* ------------------------------------------------------------------ */
/* File policy (shared by uploader UI + API)                           */
/* ------------------------------------------------------------------ */

export const MAX_FILES = 5;
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const ALLOWED_FILE_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
  "pdf",
  "zip",
  "docx",
] as const;

export const ALLOWED_FILE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export function getFileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx + 1).toLowerCase();
}

export function validateFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!(ALLOWED_FILE_EXTENSIONS as readonly string[]).includes(ext)) {
    return `“${file.name}” — unsupported file type. Allowed: ${ALLOWED_FILE_EXTENSIONS.join(", ").toUpperCase()}.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `“${file.name}” is larger than ${MAX_FILE_SIZE_MB}MB.`;
  }
  if (file.size === 0) {
    return `“${file.name}” is empty.`;
  }
  return null;
}
