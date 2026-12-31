export const MARKETPLACE_CATEGORIES = [
  {
    name: "Web Development",
    slug: "web-development",
    description: "Custom web applications, storefronts, dashboards & APIs.",
    icon: "Code2",
    gradient: "from-[#cd1c18] via-[#9b1313] to-[#230007]",
    count: 0,
  },
  {
    name: "UI/UX & Brand Design",
    slug: "ui-ux-design",
    description: "Interfaces, design systems, prototypes & visual identity.",
    icon: "PenTool",
    gradient: "from-[#9b1313] via-[#57060c] to-[#1c0005]",
    count: 0,
  },
  {
    name: "AI & Automation",
    slug: "ai-automation",
    description: "Intelligent assistants, workflow automation & integrations.",
    icon: "Sparkles",
    gradient: "from-[#7a0e14] via-[#450510] to-[#1c0005]",
    count: 0,
  },
  {
    name: "3D & Interactive",
    slug: "3d-interactive",
    description: "Interactive product showcases & motion experiences.",
    icon: "Boxes",
    gradient: "from-[#cd1c18]/80 via-[#57060c] to-[#230007]",
    count: 0,
  },
  {
    name: "E-Commerce",
    slug: "e-commerce",
    description: "Modern online stores, checkouts & conversion optimization.",
    icon: "ShoppingBag",
    gradient: "from-[#b5122a] via-[#57060c] to-[#1c0005]",
    count: 0,
  },
  {
    name: "Growth & Landing Pages",
    slug: "landing-pages",
    description: "High-converting campaign pages, copy & launch sprints.",
    icon: "MousePointerClick",
    gradient: "from-[#9b1313] via-[#38000a] to-[#1c0005]",
    count: 0,
  },
] as const;

export const MARKETPLACE_FAQS = [
  {
    question: "How does escrow protection work on CtrlPass?",
    answer:
      "When a client accepts a proposal or orders a service package, funds are held securely in CtrlPass escrow. Freelancers are paid once milestones or deliverables are reviewed and approved, and our support team mediates any disputes fairly.",
  },
  {
    question: "What is the platform commission fee?",
    answer:
      "CtrlPass charges a transparent platform fee (10% by default) only on completed contracts and service orders. There are zero listing fees for publishing services or posting projects.",
  },
  {
    question: "Can I use one account to both hire and freelance?",
    answer:
      "Yes. You select your primary role when setting up your account, and you can seamlessly collaborate across projects, contracts, and messages from one unified workspace.",
  },
  {
    question: "How do withdrawals work for freelancers?",
    answer:
      "Once your earnings clear from approved milestones or completed orders, you can request a payout via Bank Transfer, UPI, PayPal, or Wise directly from your Earnings & Withdrawals dashboard.",
  },
  {
    question: "Is messaging real-time?",
    answer:
      "Yes. Every message, proposal notification, milestone approval, and order status update syncs instantly inside your workspace without needing to refresh the page.",
  },
  {
    question: "How is authentication secured?",
    answer:
      "CtrlPass protects every account with encrypted sessions, verified email and social sign-in, and strict role-based access controls so your projects, contracts, and payments remain private and secure.",
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    index: "01",
    title: "Post or Explore",
    tagline: "Two ways to ship faster",
    duration: "2 min",
    points: [
      "Post a scoped project with budget & milestones",
      "Or browse fixed-price productized services",
      "Filter vetted freelancers by skill, rating & rate",
      "Save top talent to your shortlist",
    ],
  },
  {
    index: "02",
    title: "Compare & Align",
    tagline: "Zero black boxes",
    duration: "Same day",
    points: [
      "Receive structured proposals with milestone plans",
      "Review real portfolios & verified client ratings",
      "Chat in real time with file attachments",
      "Shortlist, negotiate, and pick your ideal partner",
    ],
  },
  {
    index: "03",
    title: "Hire with Escrow",
    tagline: "Protected from day one",
    duration: "Instant",
    points: [
      "One-click contract creation upon proposal acceptance",
      "Transparent platform fee breakdown upfront",
      "Milestone-based payment protection",
      "Clear timelines and deliverable checklists",
    ],
  },
  {
    index: "04",
    title: "Track & Deliver",
    tagline: "Built for momentum",
    duration: "Live sync",
    points: [
      "Instant notifications & live status updates",
      "Submit deliverables and request revisions cleanly",
      "Approve milestones to release earnings immediately",
      "Built-in dispute resolution if anything stalls",
    ],
  },
  {
    index: "05",
    title: "Review & Payout",
    tagline: "Reputation compounds",
    duration: "Fast payouts",
    points: [
      "Mutual 5-star reviews update rankings instantly",
      "Withdraw earnings via Bank, UPI, PayPal or Wise",
      "Re-hire favorite talent in a single click",
      "Full transaction ledger & audit trail",
    ],
  },
] as const;
