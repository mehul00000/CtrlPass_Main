import { NextResponse } from "next/server";
import { services, getService } from "@/data/services";

/**
 * GET /api/services           — all services (summary)
 * GET /api/services?slug=xyz  — a single service
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const service = getService(slug);
    if (!service) {
      return NextResponse.json(
        { success: false, error: "Service not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, service });
  }

  return NextResponse.json({
    success: true,
    services: services.map((s) => ({
      name: s.name,
      slug: s.slug,
      icon: s.icon,
      shortDescription: s.shortDescription,
      description: s.description,
      deliverables: s.deliverables,
      technologies: s.technologies,
    })),
  });
}
