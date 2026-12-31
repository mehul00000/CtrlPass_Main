/**
 * Email abstraction. The rest of the application never imports a specific
 * provider — swap implementations here without touching business logic.
 *
 * - ResendEmailService: used when EMAIL_API_KEY is configured.
 * - ConsoleEmailService: development fallback; logs instead of sending.
 */

import type { ContactRecord, LeadRecord } from "@/lib/db/store";
import { site } from "@/data/site";
import {
  BUDGET_LABELS,
  PROJECT_TYPE_LABELS,
  TIMELINE_LABELS,
  type BudgetOption,
  type ProjectType,
  type TimelineOption,
} from "@/lib/validation/project-request";

export interface EmailService {
  sendProjectConfirmation(lead: LeadRecord): Promise<void>;
  sendNewLeadNotification(lead: LeadRecord): Promise<void>;
  sendContactNotification(contact: ContactRecord): Promise<void>;
}

function leadSummary(lead: LeadRecord): string {
  const services = lead.services
    .map((s) => s.replaceAll("_", " "))
    .join(", ");
  return [
    `Project ID: ${lead.projectNumber}`,
    `Client: ${lead.name}${lead.company ? ` (${lead.company})` : ""}`,
    `Email: ${lead.email}`,
    lead.phone ? `Phone: ${lead.phone}` : null,
    `Project type: ${PROJECT_TYPE_LABELS[lead.projectType as ProjectType] ?? lead.projectType}`,
    `Services: ${services}`,
    `Budget: ${BUDGET_LABELS[lead.budget as BudgetOption] ?? lead.budget}`,
    `Timeline: ${TIMELINE_LABELS[lead.timeline as TimelineOption] ?? lead.timeline}`,
    lead.currentWebsite ? `Current website: ${lead.currentWebsite}` : null,
    "",
    "Requirements:",
    lead.description,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

class ConsoleEmailService implements EmailService {
  async sendProjectConfirmation(lead: LeadRecord): Promise<void> {
    console.info(
      `[email:console] project confirmation → ${lead.email} (${lead.projectNumber})`,
    );
  }

  async sendNewLeadNotification(lead: LeadRecord): Promise<void> {
    console.info(
      `[email:console] new lead notification → ${site.email}\n${leadSummary(lead)}`,
    );
  }

  async sendContactNotification(contact: ContactRecord): Promise<void> {
    console.info(
      `[email:console] contact notification → ${site.email}\nFrom: ${contact.name} <${contact.email}>\n${contact.message}`,
    );
  }
}

interface ResendPayload {
  from: string;
  to: string | string[];
  subject: string;
  text: string;
  reply_to?: string;
}

class ResendEmailService implements EmailService {
  constructor(
    private readonly apiKey: string,
    private readonly teamEmail: string,
  ) {}

  private async send(payload: ResendPayload): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Resend API error ${response.status}: ${body}`);
    }
  }

  async sendProjectConfirmation(lead: LeadRecord): Promise<void> {
    await this.send({
      from: `CtrlPass <notifications@${new URL(site.url).hostname}>`,
      to: lead.email,
      subject: `We've received your project — ${lead.projectNumber}`,
      text: [
        `Hi ${lead.name},`,
        "",
        `Thanks for reaching out to CtrlPass. We've received your project details and your reference number is ${lead.projectNumber}.`,
        "",
        "What happens next:",
        "1. Our team reviews your requirements (usually within one business day).",
        "2. We schedule a short discovery call.",
        "3. You receive a clear proposal with scope, timeline and pricing.",
        "",
        `Your reference number: ${lead.projectNumber}`,
        "",
        "— Team CtrlPass",
      ].join("\n"),
    });
  }

  async sendNewLeadNotification(lead: LeadRecord): Promise<void> {
    await this.send({
      from: `CtrlPass <notifications@${new URL(site.url).hostname}>`,
      to: this.teamEmail,
      subject: `New lead ${lead.projectNumber} — ${lead.name}${lead.company ? ` (${lead.company})` : ""}`,
      reply_to: lead.email,
      text: leadSummary(lead),
    });
  }

  async sendContactNotification(contact: ContactRecord): Promise<void> {
    await this.send({
      from: `CtrlPass <notifications@${new URL(site.url).hostname}>`,
      to: this.teamEmail,
      subject: `New contact message from ${contact.name}`,
      reply_to: contact.email,
      text: `From: ${contact.name}${contact.company ? ` (${contact.company})` : ""} <${contact.email}>\n\n${contact.message}`,
    });
  }
}

export function getEmailService(): EmailService {
  const apiKey = process.env.EMAIL_API_KEY;
  const teamEmail = process.env.ADMIN_EMAIL ?? site.email;
  if (apiKey) return new ResendEmailService(apiKey, teamEmail);
  return new ConsoleEmailService();
}
