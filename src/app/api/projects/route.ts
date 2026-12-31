import { NextResponse } from "next/server";
import { projects, getProject } from "@/data/projects";

/**
 * GET /api/projects           — all projects (metadata only)
 * GET /api/projects?slug=xyz  — a single project
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const project = getProject(slug);
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, project });
  }

  return NextResponse.json({
    success: true,
    projects: projects.map((p) => ({
      title: p.title,
      slug: p.slug,
      description: p.description,
      category: p.category,
      client: p.client,
      year: p.year,
      services: p.services,
      technologies: p.technologies,
      coverImage: p.coverImage,
      featured: p.featured,
    })),
  });
}
