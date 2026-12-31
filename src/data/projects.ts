import type { Project } from "@/types";
import { IMAGES } from "@/data/images";

export const projects: Project[] = [
  {
    title: "Nimbus Analytics",
    slug: "nimbus-analytics",
    description:
      "A real-time analytics platform whose marketing site turns trials into paying teams.",
    category: "SaaS",
    client: "Nimbus Labs",
    industry: "SaaS / Data Infrastructure",
    year: "2025",
    timeline: "10 weeks",
    services: ["Web Design", "Web Development", "Motion", "SEO"],
    technologies: ["Next.js", "TypeScript", "GSAP", "Tailwind CSS", "D3.js"],
    coverImage: IMAGES.architecture,
    gallery: [IMAGES.retroTech, IMAGES.landscape, IMAGES.darkProduct],
    summary:
      "Nimbus had a powerful product hidden behind a website that undersold it. We rebuilt the entire front-of-house: a scrolling narrative that walks a technical buyer from problem to proof in under ninety seconds.",
    challenge:
      "Nimbus' trial-to-paid conversion sat at 2.1% while competitors with weaker products converted at nearly double. The product was credible — the story around it was not. Engineers skimmed, founders bounced, and the pricing page leaked intent without capturing it.",
    strategy:
      "We re-segmented the audience into two journeys — technical evaluators and economic buyers — and gave each a dedicated narrative path. Interactive product sections replaced static screenshots, and every scroll beat ends with a low-friction next step instead of a hard demo gate.",
    designDirection:
      "Dark, precise, monospaced where it matters. The visual system borrows from instrument panels: dense data typography, generous negative space, and a single accent that only appears where the user should act.",
    development:
      "Next.js App Router with server components for all static narrative and client islands only where interaction demands it. GSAP ScrollTrigger drives the scroll story; every animation is scroll-bound, reduced-motion aware, and lazy-mounted below the fold.",
    results: [
      { value: "+38%", label: "Trial conversion" },
      { value: "0.9s", label: "LCP on 4G" },
      { value: "96", label: "Lighthouse performance" },
    ],
    liveUrl: "https://example.com",
    featured: true,
  },
  {
    title: "Atelier Noir",
    slug: "atelier-noir",
    description:
      "An e-commerce experience for a fashion atelier where the catalogue reads like an editorial.",
    category: "E-commerce",
    client: "Atelier Noir",
    industry: "Fashion / Retail",
    year: "2025",
    timeline: "14 weeks",
    services: ["E-commerce", "Art Direction", "Development", "Photography"],
    technologies: ["Next.js", "Shopify Storefront API", "Framer Motion"],
    coverImage: IMAGES.darkProduct,
    gallery: [IMAGES.editorial, IMAGES.interior, IMAGES.architecture],
    summary:
      "Atelier Noir sells restraint. The store we built treats every product as a spread in a magazine — full-bleed imagery, slow reveals, and a checkout that disappears into two taps.",
    challenge:
      "The atelier's previous template store made €900 garments look like clearance items. Products lived in rigid grids, the brand's typography was nowhere, and mobile checkout abandoned three out of four carts.",
    strategy:
      "We rebuilt the catalogue around editorial pacing: fewer products per viewport, cinematic hover states on desktop, and swipe-native galleries on mobile. Structured product storytelling — material, provenance, fit — replaced spec tables.",
    designDirection:
      "Black on black, ivory type, and photography given the first word. The interface stays quiet so the garments carry the page.",
    development:
      "Headless Shopify with Next.js storefront, image pipelines tuned per breakpoint, and optimistic cart state that feels instant even on 3G.",
    results: [
      { value: "+61%", label: "Mobile conversion" },
      { value: "2.4×", label: "Average order value" },
      { value: "-27%", label: "Checkout abandonment" },
    ],
    featured: true,
  },
  {
    title: "Vertex Configurator",
    slug: "vertex-configurator",
    description:
      "A real-time 3D product configurator that lets buyers assemble, orbit and price their machine in the browser.",
    category: "3D",
    client: "Vertex Industrial",
    industry: "Manufacturing",
    year: "2025",
    timeline: "16 weeks",
    services: ["3D", "Interactive Experience", "Web Development"],
    technologies: ["Three.js", "React Three Fiber", "GLSL", "Next.js"],
    coverImage: IMAGES.retroTech,
    gallery: [IMAGES.architecture, IMAGES.landscape, IMAGES.darkProduct],
    summary:
      "Vertex sells modular industrial machines configured by sales calls. We moved the first ninety percent of that conversation into the browser — a WebGL configurator with real-time pricing and shareable build links.",
    challenge:
      "Every deal started with a two-week quote cycle. Buyers couldn't see what they were buying, sales reproduced the same three configurations by hand, and the PDF catalogue was doing active damage.",
    strategy:
      "Meet the buyer in the browser. The configurator maps every SKU option to 3D geometry with live pricing, and every build serializes to a URL the sales team can open and continue.",
    designDirection:
      "Engineering-drawing aesthetics: hairline grids, dimension lines, and a materials palette sampled from the actual product line.",
    development:
      "Three.js with draco-compressed geometry streamed on demand, a custom GLSL studio-lighting rig, and deterministic build serialization. Degrades to a static gallery when WebGL is unavailable.",
    results: [
      { value: "-71%", label: "Quote cycle time" },
      { value: "4.6min", label: "Avg. session on configurator" },
      { value: "3.1×", label: "Inbound qualified leads" },
    ],
    featured: true,
  },
  {
    title: "Haven Studio",
    slug: "haven-studio",
    description:
      "A portfolio and lead-generation site for an interior architecture practice.",
    category: "Websites",
    client: "Haven Studio",
    industry: "Architecture / Interiors",
    year: "2024",
    timeline: "8 weeks",
    services: ["Web Design", "Development", "Copywriting"],
    technologies: ["Next.js", "GSAP", "Sanity CMS"],
    coverImage: IMAGES.interior,
    gallery: [IMAGES.architecture, IMAGES.editorial, IMAGES.landscape],
    summary:
      "Haven's work photographs beautifully and converts quietly. The site we designed gives each project room to breathe while routing serious enquiries to a structured brief.",
    challenge:
      "A practice with a three-month waitlist was still sending JPG attachments by email. Projects were presented as thumbnails, the process was invisible, and every enquiry started from zero context.",
    strategy:
      "Present twelve projects as case studies with materials, constraints and outcomes. Replace the contact form with a two-minute project brief that qualifies scope and budget before the first call.",
    designDirection:
      "Gallery white, oversized serifs, and photography displayed at architectural scale. The interface borrows more from print than from software.",
    development:
      "Sanity-backed content models so the studio publishes new work without a developer, with image pipelines that keep full-bleed photography under 200KB.",
    results: [
      { value: "+44", label: "Qualified briefs / quarter" },
      { value: "1:32", label: "Avg. time on case studies" },
      { value: "0", label: "Developer hours to publish" },
    ],
    featured: false,
  },
  {
    title: "Pulseboard",
    slug: "pulseboard",
    description:
      "A launch site for a status-monitoring platform, built around one live, animated dashboard.",
    category: "SaaS",
    client: "Pulseboard Inc.",
    industry: "DevTools / SaaS",
    year: "2024",
    timeline: "6 weeks",
    services: ["Landing Page", "Web Development", "Motion"],
    technologies: ["Next.js", "GSAP", "Canvas API"],
    coverImage: IMAGES.landscape,
    gallery: [IMAGES.retroTech, IMAGES.architecture, IMAGES.darkProduct],
    summary:
      "The product is a live dashboard, so the landing page is one too. A canvas-driven simulation of the product anchors the entire page and does the demo before the demo.",
    challenge:
      "Pulseboard's hero said 'real-time monitoring' — and then showed a screenshot from 2022. The gap between claim and proof was the entire conversion problem.",
    strategy:
      "Show, don't claim. A simulated incident plays out in the hero canvas: latency spikes, the alert fires, the on-call timeline assembles itself. Copy supports what the eye just verified.",
    designDirection:
      "Terminal green on near-black, monospace numerics, motion tuned to data cadence rather than decoration.",
    development:
      "A single requestAnimationFrame loop drives the hero simulation and pauses off-screen. Everything below it is static server-rendered markup.",
    results: [
      { value: "+52%", label: "Demo requests" },
      { value: "2.1×", label: "Scroll depth" },
      { value: "99", label: "Lighthouse performance" },
    ],
    featured: false,
  },
  {
    title: "Meridian Journal",
    slug: "meridian-journal",
    description:
      "An editorial platform for long-form writing with typography that behaves like print.",
    category: "Brand",
    client: "Meridian Media",
    industry: "Publishing",
    year: "2024",
    timeline: "12 weeks",
    services: ["Brand", "Web Design", "Development", "CMS"],
    technologies: ["Next.js", "Sanity CMS", "Variable Fonts"],
    coverImage: IMAGES.editorial,
    gallery: [IMAGES.darkProduct, IMAGES.interior, IMAGES.landscape],
    summary:
      "Meridian publishes essays worth an uninterrupted twenty minutes. Every design decision — measure, rhythm, color temperature — protects that reading experience.",
    challenge:
      "Great writing trapped in a feed-based template: no typographic hierarchy, average time-on-page under a minute, and a paywall nobody finished scrolling to.",
    strategy:
      "Rebuild the reading experience first. Variable-font typography tuned per viewport, footnotes that unfold inline, and an archive that invites drifting as much as searching.",
    designDirection:
      "Ink, paper tones and a single red for emphasis. The wordmark and the masthead do the branding; chrome stays out of the way.",
    development:
      "Server-rendered articles with font subsetting per weight, reading-progress without layout shift, and an editor-friendly Sanity workflow.",
    results: [
      { value: "5:40", label: "Avg. time on essay" },
      { value: "+84%", label: "Newsletter conversions" },
      { value: "68%", label: "Return reader rate" },
    ],
    featured: false,
  },
];

export const projectCategories = [
  "All",
  "Websites",
  "SaaS",
  "E-commerce",
  "Brand",
  "Interactive",
  "3D",
] as const;

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}
