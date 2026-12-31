import { mutation } from "./_generated/server";

/**
 * Idempotent marketplace seed script — sets up categories and platform settings
 * without inserting any demo/fake projects.
 */
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const existingCats = await ctx.db.query("categories").collect();
    if (existingCats.length > 0) {
      return { status: "already_seeded", categories: existingCats.length };
    }

    const catDefs = [
      { name: "Web Development", slug: "web-development", description: "Next.js, React, full-stack web apps & APIs.", icon: "Code2", order: 1 },
      { name: "UI/UX & Brand Design", slug: "ui-ux-design", description: "Interfaces, design systems, Figma prototypes & identity.", icon: "PenTool", order: 2 },
      { name: "AI & Automation", slug: "ai-automation", description: "LLM agents, RAG workflows, chatbots & pipelines.", icon: "Sparkles", order: 3 },
      { name: "3D & Interactive", slug: "3d-interactive", description: "WebGL, Three.js configurators & motion experiences.", icon: "Boxes", order: 4 },
      { name: "E-Commerce", slug: "e-commerce", description: "Headless Shopify, Stripe checkouts & conversion stores.", icon: "ShoppingBag", order: 5 },
      { name: "Growth & Landing Pages", slug: "landing-pages", description: "High-converting campaign pages & CRO sprints.", icon: "MousePointerClick", order: 6 },
    ];

    for (const c of catDefs) {
      await ctx.db.insert("categories", { ...c, active: true });
    }

    const settings = [
      ["commissionRate", "10"],
      ["minWithdrawal", "20"],
      ["platformName", "CtrlPass"],
      ["supportEmail", "mehulsharma31253@gmail.com"],
      ["maintenanceMode", "false"],
    ];
    for (const [key, value] of settings) {
      await ctx.db.insert("platformSettings", { key, value, updatedAt: Date.now() });
    }

    return { status: "seeded_categories_and_settings", categories: catDefs.length };
  },
});
