import type { Service } from "@/types";

export const services: Service[] = [
  {
    name: "Web Design",
    slug: "web-design",
    icon: "PenTool",
    shortDescription: "UX/UI and visual design that earns attention and holds it.",
    description:
      "Interfaces designed around your users' decisions, not around templates. We design the whole surface — brand expression, layout systems, interaction states, and the content architecture that holds them together.",
    problem:
      "Most websites don't fail on features. They fail on clarity: visitors can't tell what the product is, who it's for, or what to do next — so they leave.",
    approach: [
      "Research the audience and the decisions they need to make.",
      "Architect content before pixels — narrative first, layout second.",
      "Design systems, not pages: type scales, spacing, states and components.",
      "Prototype the interactions that matter and test them with real copy.",
      "Hand off a documented system engineering can build without guessing.",
    ],
    deliverables: [
      "UX research summary",
      "Information architecture",
      "High-fidelity UI design",
      "Interactive prototype",
      "Design system documentation",
    ],
    technologies: ["Figma", "Framer", "Design tokens", "Storybook"],
    examples: ["haven-studio", "meridian-journal"],
    faq: [
      {
        question: "Do you design in Figma?",
        answer:
          "Yes — Figma is our design tool, and every engagement ends with a structured, token-based file your team can extend.",
      },
      {
        question: "Can you work with our existing brand?",
        answer:
          "Absolutely. We extend existing identity systems into digital guidelines rather than reinventing them.",
      },
      {
        question: "Do you do logos and branding?",
        answer:
          "We design brand-in-digital: wordmark refinement, color and type systems for screens, and motion identity. For full brand identity we partner with specialist studios.",
      },
    ],
  },
  {
    name: "Web Development",
    slug: "web-development",
    icon: "Code2",
    shortDescription:
      "Modern, high-performance website development built to score green.",
    description:
      "Production-grade builds with Next.js and TypeScript: server-rendered by default, animated where it earns its place, and measured against Core Web Vitals — not vibes.",
    problem:
      "Beautiful designs routinely die in development: heavy page builders, 40-plugin stacks, and 8-second loads that quietly tax every ranking and every conversion.",
    approach: [
      "Server-first architecture — JavaScript only where interaction demands it.",
      "Component systems with strict TypeScript, reusable and typed end-to-end.",
      "Performance budgets enforced from the first commit.",
      "Accessibility (WCAG 2.2 AA) built in, not audited in.",
      "CI/CD with automated checks on every pull request.",
    ],
    deliverables: [
      "Production Next.js application",
      "CMS integration",
      "Performance & accessibility report",
      "Deployment pipeline",
      "Technical documentation",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Vercel"],
    examples: ["nimbus-analytics", "haven-studio"],
    faq: [
      {
        question: "Which stack do you build on?",
        answer:
          "Next.js + TypeScript + Tailwind for the web. It gives us performance, SEO and hiring-friendliness in one package. We deviate only when your requirements justify it.",
      },
      {
        question: "Do you work with our backend team?",
        answer:
          "Yes — we regularly integrate with existing APIs, or build the missing pieces ourselves.",
      },
      {
        question: "Can you take over an existing codebase?",
        answer:
          "Usually. We start with a technical audit and give you a staged plan instead of a rewrite pitch.",
      },
    ],
  },
  {
    name: "Landing Pages",
    slug: "landing-pages",
    icon: "MousePointerClick",
    shortDescription: "Conversion-focused pages for launches, campaigns and products.",
    description:
      "One page, one job. We design and build landing pages that communicate the offer in seconds and guide a single decision with zero friction.",
    problem:
      "Traffic is expensive. Sending it to a homepage that explains everything converts nobody — a landing page that explains one thing converts consistently.",
    approach: [
      "Define the one action the page exists to produce.",
      "Write the narrative before the layout — hook, proof, objection, action.",
      "Design for the first viewport and the last decision.",
      "Instrument every variant so the next launch starts smarter.",
    ],
    deliverables: [
      "Conversion copy",
      "Responsive design",
      "Production build",
      "Analytics & event tracking",
      "A/B testing setup",
    ],
    technologies: ["Next.js", "Motion", "Analytics", "Experimentation tools"],
    examples: ["pulseboard", "nimbus-analytics"],
    faq: [
      {
        question: "How fast can you ship a landing page?",
        answer:
          "A focused landing page typically ships in 2–3 weeks including copy, design and build.",
      },
      {
        question: "Do you write the copy?",
        answer:
          "Yes — conversion copy is part of every landing page engagement, because layout and message can't be designed separately.",
      },
      {
        question: "Can you test variants?",
        answer:
          "Yes. We ship with analytics events from day one and can set up structured A/B testing on request.",
      },
    ],
  },
  {
    name: "E-commerce",
    slug: "e-commerce",
    icon: "ShoppingBag",
    shortDescription: "Online stores and product experiences that sell the story.",
    description:
      "Headless storefronts where product presentation is the product. Fast catalogues, editorial merchandising, and a checkout engineered around the two-thumb mobile buyer.",
    problem:
      "Template stores make considered purchases look like commodity listings. When products need explanation, a grid with filters is the wrong shape entirely.",
    approach: [
      "Map the buying journey for your specific product category.",
      "Design product storytelling: media, materials, fit, proof.",
      "Headless architecture for speed without merchandising limits.",
      "Optimize checkout ruthlessly — every field must defend its existence.",
    ],
    deliverables: [
      "Storefront design",
      "Headless build",
      "Payment & shipping integration",
      "Merchandising system",
      "Post-launch optimization plan",
    ],
    technologies: ["Shopify", "Next.js", "Stripe", "Sanity CMS"],
    examples: ["atelier-noir"],
    faq: [
      {
        question: "Do you work with Shopify?",
        answer:
          "Yes — headless Shopify is our default for e-commerce, giving you a world-class admin with a fully custom storefront.",
      },
      {
        question: "Can you migrate our existing store?",
        answer:
          "Yes, including catalogue data, redirects and SEO preservation. Migration is planned so rankings survive.",
      },
      {
        question: "What about payments and taxes?",
        answer:
          "We integrate Stripe, Shopify Payments, Razorpay and regional gateways, plus shipping and tax logic where you sell.",
      },
    ],
  },
  {
    name: "Interactive Experiences",
    slug: "interactive-experiences",
    icon: "Sparkles",
    shortDescription: "Advanced interactions, scroll stories and motion systems.",
    description:
      "The layer that makes a site feel alive: scroll-driven narrative, magnetic micro-interactions, page transitions and motion systems with a performance budget.",
    problem:
      "Animation usually arrives as decoration — spinners, particles, parallax nobody asked for — and costs a second of load time per giggle.",
    approach: [
      "Every interaction must serve storytelling, navigation or brand.",
      "A single motion system — eases, durations, reveals — across the site.",
      "Scroll-bound and interruptible; reduced-motion always respected.",
      "Profiled on mid-range hardware, not just the studio's machines.",
    ],
    deliverables: [
      "Motion system & principles",
      "Signature interactions",
      "Page transitions",
      "Performance-verified build",
    ],
    technologies: ["GSAP", "ScrollTrigger", "Lenis", "Motion"],
    examples: ["pulseboard", "vertex-configurator"],
    faq: [
      {
        question: "Will animations hurt our performance scores?",
        answer:
          "Not the way we build them. GPU-friendly transforms, lazy-mounted scenes and scroll-binding keep animation off the critical path.",
      },
      {
        question: "What about accessibility?",
        answer:
          "Every animated experience ships with a reduced-motion variant and keyboard operability. The site must work with the spectacle off.",
      },
      {
        question: "Can you add motion to our existing site?",
        answer:
          "Yes — we often start with a motion audit of one key flow, then expand.",
      },
    ],
  },
  {
    name: "3D Websites",
    slug: "3d-websites",
    icon: "Boxes",
    shortDescription: "Three-dimensional digital experiences, used where they earn it.",
    description:
      "Real-time 3D in the browser with Three.js: product configurators, spatial storytelling and hero scenes that degrade gracefully to a beautiful 2D experience.",
    problem:
      "3D gets added for the demo reel and ships as a 12MB asset that melts phones. Done right, it's a product surface; done wrong, it's a loading screen.",
    approach: [
      "3D only when it explains or sells something flat cannot.",
      "Compressed geometry, streamed assets, strict memory budgets.",
      "Interactive by design — orbit, configure, assemble, not just rotate.",
      "Static fallback that keeps the site excellent without WebGL.",
    ],
    deliverables: [
      "3D art direction",
      "Optimized WebGL scenes",
      "Interaction design",
      "Performance & device testing",
      "2D fallback experience",
    ],
    technologies: ["Three.js", "React Three Fiber", "GLSL", "Blender pipeline"],
    examples: ["vertex-configurator"],
    faq: [
      {
        question: "Do you build the 3D models?",
        answer:
          "We art-direct and optimize models, and work with 3D artists for high-fidelity assets. CAD/STEP files from your engineering team are a great starting point.",
      },
      {
        question: "Will it run on mobile?",
        answer:
          "Yes — that's the budget, not the afterthought. Scenes are tested across low-end Android before launch.",
      },
      {
        question: "Can users configure products in 3D?",
        answer:
          "That's one of our signature builds — real-time configurators with pricing, serialized to shareable URLs.",
      },
    ],
  },
  {
    name: "Website Redesign",
    slug: "website-redesign",
    icon: "RefreshCw",
    shortDescription: "Modernizing outdated websites without losing what works.",
    description:
      "A redesign that starts from evidence: what your current site does well, what it leaks, and the shortest path to a modern, fast, convertible experience.",
    problem:
      "Redesigns are bought as cosmetics and fail as strategy — new paint over the same funnel, with SEO wreckage as a bonus.",
    approach: [
      "Audit analytics, search equity and content before designing anything.",
      "Keep what converts; rebuild what confuses.",
      "Preserve URLs and authority with a deliberate redirect map.",
      "Relaunch behind feature flags with rollback ready.",
    ],
    deliverables: [
      "Audit report",
      "Redesigned experience",
      "Content migration",
      "SEO preservation plan",
      "Launch & monitoring",
    ],
    technologies: ["Next.js", "Analytics", "Search Console", "A/B tooling"],
    examples: ["nimbus-analytics", "atelier-noir"],
    faq: [
      {
        question: "Will we lose our Google rankings?",
        answer:
          "A planned redesign protects them: we audit rankings first, map every URL, and monitor Search Console through launch.",
      },
      {
        question: "Can you redesign in phases?",
        answer:
          "Yes — most of our redesigns ship in stages, starting with the pages that carry the most revenue.",
      },
      {
        question: "How long does a redesign take?",
        answer:
          "Typically 8–16 weeks depending on content volume and integrations.",
      },
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
