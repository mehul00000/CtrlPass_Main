import { mutation } from "./_generated/server";

const LIVE_PROJECTS = [
  {
    title: "Xebure — Digital Design & Development Studio",
    slug: "xebure-live",
    description:
      "Full-stack editorial studio website with smooth scroll choreography, dark interface system, and interactive case studies.",
    categorySlug: "web-development",
    skills: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    budgetMin: 2500,
    budgetMax: 4500,
    timeline: "4 weeks",
    url: "https://xebure.netlify.app/",
  },
  {
    title: "CtrlPass — Streaming & Discovery Platform",
    slug: "ctrlpass-live",
    description:
      "Dark-mode cinematic streaming discovery platform featuring curated carousels, category browsing, and authentication.",
    categorySlug: "web-development",
    skills: ["Next.js", "React", "UI/UX", "Authentication"],
    budgetMin: 3500,
    budgetMax: 6000,
    timeline: "6 weeks",
    url: "https://ctrlpass.in/",
  },
  {
    title: "StoreSaree — E-Commerce Storefront",
    slug: "storesaree-live",
    description:
      "Modern ethnic wear e-commerce storefront designed for editorial product presentation and smooth mobile browsing.",
    categorySlug: "e-commerce",
    skills: ["E-Commerce", "UI/UX", "Responsive Design"],
    budgetMin: 2000,
    budgetMax: 3800,
    timeline: "4 weeks",
    url: "https://storesaree.netlify.app/",
  },
  {
    title: "Cafe Tempe — Three O'Clock Hospitality Website",
    slug: "cafetempe-live",
    description:
      "Atmospheric coffee brand website featuring an animated intro, menu discovery, gallery, and online ordering flows.",
    categorySlug: "ui-ux-design",
    skills: ["Brand Design", "Animation", "Web Development"],
    budgetMin: 1500,
    budgetMax: 2800,
    timeline: "3 weeks",
    url: "https://cafetempe.netlify.app/",
  },
  {
    title: "Lips Brand — Beauty & Cosmetic Showcase",
    slug: "lipsbrand-live",
    description:
      "High-contrast cosmetic brand website with luxury visual direction, product highlights, and conversion-focused layout.",
    categorySlug: "ui-ux-design",
    skills: ["Branding", "UI/UX", "Landing Page"],
    budgetMin: 1400,
    budgetMax: 2500,
    timeline: "2 weeks",
    url: "https://lipsbrand.netlify.app/",
  },
  {
    title: "Gumberi — Modern Fashion Web App",
    slug: "gumberi-live",
    description:
      "Editorial fashion web application built around warm minimal photography, clean typography, and smooth catalog flows.",
    categorySlug: "e-commerce",
    skills: ["React", "Design Systems", "Responsive UI"],
    budgetMin: 2200,
    budgetMax: 3900,
    timeline: "4 weeks",
    url: "https://gumberi.netlify.app/",
  },
  {
    title: "CupTwoEat — Food & Cafe Experience",
    slug: "cuptwoeat-live",
    description:
      "Playful, appetizing food and beverage web showcase highlighting signature cups, menus, and local ordering.",
    categorySlug: "landing-pages",
    skills: ["Landing Page", "UI/UX", "Branding"],
    budgetMin: 1200,
    budgetMax: 2200,
    timeline: "2 weeks",
    url: "https://cuptwoeat.netlify.app/",
  },
  {
    title: "BorrowCircle — Peer-to-Peer Rental Platform",
    slug: "borrowcircle-live",
    description:
      "Community rental marketplace platform connecting lenders and borrowers with clean search, listings, and booking flows.",
    categorySlug: "web-development",
    skills: ["Full-Stack", "Marketplace", "TypeScript"],
    budgetMin: 3000,
    budgetMax: 5500,
    timeline: "6 weeks",
    url: "https://borrowcircle.netlify.app/",
  },
];

export const seedCompletedLiveProjects = mutation({
  args: {},
  handler: async (ctx) => {
    const admin = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "mehulsharma31253@gmail.com"))
      .unique();
    if (!admin) {
      throw new Error("Admin user mehulsharma31253@gmail.com not found.");
    }

    const categories = await ctx.db.query("categories").collect();
    if (!categories.length) {
      throw new Error("No categories found. Run seed:seedAll first.");
    }
    const catBySlug = new Map(categories.map((c) => [c.slug, c._id]));
    const fallbackCat = categories[0]._id;

    let inserted = 0;
    let skipped = 0;

    for (const p of LIVE_PROJECTS) {
      const existing = await ctx.db
        .query("projects")
        .withIndex("by_slug", (q) => q.eq("slug", p.slug))
        .unique();
      if (existing) {
        if (existing.status !== "completed") {
          await ctx.db.patch(existing._id, { status: "completed" });
        }
        skipped++;
        continue;
      }

      await ctx.db.insert("projects", {
        clientId: admin._id,
        categoryId: catBySlug.get(p.categorySlug) ?? fallbackCat,
        title: p.title,
        slug: p.slug,
        description: p.description,
        skills: p.skills,
        budgetMin: p.budgetMin,
        budgetMax: p.budgetMax,
        budgetType: "fixed",
        timeline: p.timeline,
        experienceLevel: "expert",
        attachments: [{ name: "Live Website", url: p.url }],
        status: "completed",
        featured: true,
        proposalCount: 0,
        createdAt: Date.now(),
      });
      inserted++;
    }

    return { status: "done", inserted, skipped, total: LIVE_PROJECTS.length };
  },
});
