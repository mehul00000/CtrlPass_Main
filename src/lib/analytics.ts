/**
 * Analytics abstraction (docs/security.md §39).
 *
 * Only product/business events are tracked — never project descriptions,
 * phone numbers, internal notes or uploaded files.
 */

export type AnalyticsEvent =
  | "PAGE_VIEW"
  | "PROJECT_VIEW"
  | "SERVICE_VIEW"
  | "CTA_CLICK"
  | "START_PROJECT_CLICK"
  | "FORM_STARTED"
  | "FORM_STEP_COMPLETED"
  | "FORM_ABANDONED"
  | "FORM_SUBMITTED"
  | "CONTACT_SUBMITTED"
  | "EMAIL_CLICK";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function track(
  event: AnalyticsEvent,
  props: Record<string, string | number> = {},
): void {
  if (typeof window === "undefined") return;

  // Wire your provider here (GA4 dataLayer, Plausible, PostHog, …).
  // Kept as a dataLayer push so no third-party script loads by default.
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...props });
}
