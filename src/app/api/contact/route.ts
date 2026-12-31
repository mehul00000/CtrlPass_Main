import { NextResponse, type NextRequest } from "next/server";
import { contactSchema } from "@/lib/validation/contact";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { createContact } from "@/lib/db/store";
import { getEmailService } from "@/lib/email/email.service";
import { bodyTooLarge, MAX_CONTACT_BODY_BYTES } from "@/lib/http/body-limit";

export const runtime = "nodejs";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

/** POST /api/contact — public, rate limited, honeypot-protected. */
export async function POST(request: NextRequest) {
  try {
    if (bodyTooLarge(request, MAX_CONTACT_BODY_BYTES)) {
      return NextResponse.json(
        { success: false, error: "Request too large." },
        { status: 413 },
      );
    }

    const ip = getClientIp(request.headers);
    const limit = rateLimit(`contact:${ip}`, RATE_LIMIT, RATE_WINDOW_MS);
    if (!limit.success) {
      return NextResponse.json(
        { success: false, error: "Too many messages. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) },
        },
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request format." },
        { status: 400 },
      );
    }

    // Honeypot — fake success for bots.
    if (String(body.company_url ?? "").trim() !== "") {
      return NextResponse.json({ success: true });
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        { success: false, error: "Please correct the highlighted fields.", fieldErrors },
        { status: 400 },
      );
    }

    const contact = await createContact(parsed.data);

    try {
      // Awaited: an unhandled rejection here would crash the Node process
      // when a real email provider is configured.
      await getEmailService().sendContactNotification(contact);
    } catch (error) {
      console.error("[contact] notification failed:", error);
    }

    return NextResponse.json({ success: true, contactId: contact.id });
  } catch (error) {
    console.error("[contact] failed:", error);
    return NextResponse.json(
      { success: false, error: "Unable to send your message. Please try again." },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed." },
    { status: 405 },
  );
}
