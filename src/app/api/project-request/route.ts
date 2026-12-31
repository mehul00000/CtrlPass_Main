import { NextResponse, type NextRequest } from "next/server";
import { projectRequestSchema, validateFile, MAX_FILES } from "@/lib/validation/project-request";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { createLead, updateLeadFiles, type LeadFileRecord } from "@/lib/db/store";
import { getStorageService } from "@/lib/storage/storage.service";
import { getEmailService } from "@/lib/email/email.service";
import { bodyTooLarge, MAX_PROJECT_REQUEST_BODY_BYTES } from "@/lib/http/body-limit";

export const runtime = "nodejs";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

/**
 * POST /api/project-request — the primary lead pipeline.
 *
 * Server process (docs/trd.md §17):
 * body-size guard → parse → validate → sanitize → rate limit → spam check →
 * store lead → save files → activity log → emails → success.
 */
export async function POST(request: NextRequest) {
  try {
    // 0. Reject oversized bodies before buffering them into memory.
    if (bodyTooLarge(request, MAX_PROJECT_REQUEST_BODY_BYTES)) {
      return NextResponse.json(
        { success: false, error: "Upload too large." },
        { status: 413 },
      );
    }

    // 1. Rate limit
    const ip = getClientIp(request.headers);
    const limit = rateLimit(`project-request:${ip}`, RATE_LIMIT, RATE_WINDOW_MS);
    if (!limit.success) {
      return NextResponse.json(
        { success: false, error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) },
        },
      );
    }

    // 2. Parse multipart form
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request format." },
        { status: 400 },
      );
    }

    // 3. Honeypot — bots fill hidden fields; humans never see them.
    //    Respond with fake success so we don't teach the bot anything.
    const honeypot = String(formData.get("company_url") ?? "");
    if (honeypot.trim() !== "") {
      return NextResponse.json({
        success: true,
        projectId: "00000000-0000-0000-0000-000000000000",
        projectNumber: "XB-0000",
      });
    }

    // 4. Validate payload (shared Zod schema)
    // Arrays are sliced to their schema maxima BEFORE validation — GHSA-mrhx-c7xc-m3w5
    // (zod can exhaust memory on oversized constrained collections).
    const references = formData
      .getAll("references")
      .slice(0, 12)
      .map((r) => String(r).trim())
      .filter(Boolean);
    const payload = {
      name: String(formData.get("name") ?? ""),
      company: String(formData.get("company") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      projectType: String(formData.get("projectType") ?? ""),
      services: formData.getAll("services").slice(0, 12).map((s) => String(s)),
      budget: String(formData.get("budget") ?? ""),
      timeline: String(formData.get("timeline") ?? ""),
      description: String(formData.get("description") ?? ""),
      currentWebsite: String(formData.get("currentWebsite") ?? ""),
      references,
      competitors: String(formData.get("competitors") ?? ""),
      specialRequirements: String(formData.get("specialRequirements") ?? ""),
    };

    const parsed = projectRequestSchema.safeParse(payload);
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
    const input = parsed.data;

    // 5. Validate uploaded files (independent of browser claims)
    const uploadedFiles = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (uploadedFiles.length > MAX_FILES) {
      return NextResponse.json(
        { success: false, error: `Maximum ${MAX_FILES} files allowed.` },
        { status: 400 },
      );
    }
    for (const file of uploadedFiles) {
      const fileError = validateFile(file);
      if (fileError) {
        return NextResponse.json(
          { success: false, error: fileError },
          { status: 400 },
        );
      }
    }

    // 6. Persist lead, then files (storage keys are server-generated)
    const lead = await createLead({
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      projectType: input.projectType,
      services: input.services,
      budget: input.budget,
      timeline: input.timeline,
      description: input.description,
      currentWebsite: input.currentWebsite ?? "",
      references: input.references,
      competitors: input.competitors,
      specialRequirements: input.specialRequirements,
    });

    const fileRecords: LeadFileRecord[] = [];
    if (uploadedFiles.length > 0) {
      const storage = getStorageService();
      for (const file of uploadedFiles) {
        try {
          const stored = await storage.save(lead.id, file);
          fileRecords.push({
            id: crypto.randomUUID(),
            fileName: stored.fileName,
            storageKey: stored.storageKey,
            fileType: stored.fileType,
            fileSize: stored.fileSize,
            createdAt: new Date().toISOString(),
          });
        } catch (error) {
          // A failed upload must not lose the lead.
          console.error("[project-request] file storage failed:", error);
        }
      }
    }
    if (fileRecords.length > 0) {
      // Persist the file records against the lead.
      await updateLeadFiles(lead.id, fileRecords);
    }

    // 7. Emails — best effort, never block the success response
    const email = getEmailService();
    try {
      await email.sendProjectConfirmation(lead);
    } catch (error) {
      console.error("[project-request] confirmation email failed:", error);
    }
    try {
      await email.sendNewLeadNotification(lead);
    } catch (error) {
      console.error("[project-request] team notification failed:", error);
    }

    return NextResponse.json({
      success: true,
      projectId: lead.id,
      projectNumber: lead.projectNumber,
    });
  } catch (error) {
    // Never leak internals to the client (docs/security.md §29).
    console.error("[project-request] failed:", error);
    return NextResponse.json(
      { success: false, error: "Unable to submit your project request. Please try again." },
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
