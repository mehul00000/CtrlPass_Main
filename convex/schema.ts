import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    role: v.union(v.literal("client"), v.literal("freelancer"), v.literal("admin")),
    onboarded: v.boolean(),
    suspended: v.optional(v.boolean()),
    verified: v.optional(v.boolean()),
    headline: v.optional(v.string()),
    bio: v.optional(v.string()),
    company: v.optional(v.string()),
    location: v.optional(v.string()),
    skills: v.array(v.string()),
    languages: v.array(v.string()),
    hourlyRate: v.optional(v.number()),
    availability: v.optional(
      v.union(v.literal("available"), v.literal("busy"), v.literal("offline")),
    ),
    responseTime: v.optional(v.string()),
    rating: v.number(),
    reviewCount: v.number(),
    completedProjects: v.number(),
    totalEarnings: v.number(),
    totalSpent: v.number(),
    portfolio: v.array(
      v.object({
        id: v.string(),
        title: v.string(),
        description: v.string(),
        imageUrl: v.string(),
        projectUrl: v.optional(v.string()),
        tags: v.array(v.string()),
      }),
    ),
    createdAt: v.number(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"])
    .index("by_rating", ["rating"]),

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    icon: v.string(),
    accentFrom: v.optional(v.string()),
    accentTo: v.optional(v.string()),
    order: v.number(),
    active: v.boolean(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  services: defineTable({
    freelancerId: v.id("users"),
    categoryId: v.id("categories"),
    title: v.string(),
    slug: v.string(),
    shortDescription: v.string(),
    description: v.string(),
    price: v.number(),
    deliveryDays: v.number(),
    revisions: v.number(),
    coverImage: v.string(),
    gallery: v.array(v.string()),
    tags: v.array(v.string()),
    features: v.array(v.string()),
    packages: v.array(
      v.object({
        name: v.string(),
        description: v.string(),
        price: v.number(),
        deliveryDays: v.number(),
        revisions: v.number(),
        features: v.array(v.string()),
      }),
    ),
    faq: v.array(
      v.object({
        question: v.string(),
        answer: v.string(),
      }),
    ),
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("draft"),
      v.literal("rejected"),
    ),
    featured: v.optional(v.boolean()),
    rating: v.number(),
    reviewCount: v.number(),
    orderCount: v.number(),
    views: v.number(),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_freelancer", ["freelancerId"])
    .index("by_category", ["categoryId"])
    .index("by_status", ["status"]),

  projects: defineTable({
    clientId: v.id("users"),
    categoryId: v.id("categories"),
    title: v.string(),
    slug: v.string(),
    description: v.string(),
    skills: v.array(v.string()),
    budgetMin: v.number(),
    budgetMax: v.number(),
    budgetType: v.union(v.literal("fixed"), v.literal("hourly")),
    timeline: v.string(),
    experienceLevel: v.optional(
      v.union(v.literal("entry"), v.literal("intermediate"), v.literal("expert")),
    ),
    attachments: v.array(
      v.object({
        name: v.string(),
        url: v.string(),
        storageId: v.optional(v.id("_storage")),
      }),
    ),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("disputed"),
    ),
    featured: v.optional(v.boolean()),
    proposalCount: v.number(),
    hiredFreelancerId: v.optional(v.id("users")),
    createdAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_client", ["clientId"])
    .index("by_category", ["categoryId"])
    .index("by_status", ["status"]),

  proposals: defineTable({
    projectId: v.id("projects"),
    freelancerId: v.id("users"),
    coverLetter: v.string(),
    bidAmount: v.number(),
    deliveryDays: v.number(),
    milestones: v.array(
      v.object({
        title: v.string(),
        amount: v.number(),
        dueDays: v.number(),
      }),
    ),
    attachments: v.array(v.object({ name: v.string(), url: v.string() })),
    status: v.union(
      v.literal("pending"),
      v.literal("shortlisted"),
      v.literal("accepted"),
      v.literal("rejected"),
      v.literal("withdrawn"),
    ),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_freelancer", ["freelancerId"])
    .index("by_project_freelancer", ["projectId", "freelancerId"]),

  contracts: defineTable({
    projectId: v.optional(v.id("projects")),
    serviceId: v.optional(v.id("services")),
    proposalId: v.optional(v.id("proposals")),
    clientId: v.id("users"),
    freelancerId: v.id("users"),
    title: v.string(),
    description: v.string(),
    type: v.union(v.literal("project"), v.literal("service")),
    amount: v.number(),
    platformFee: v.number(),
    netAmount: v.number(),
    status: v.union(
      v.literal("active"),
      v.literal("in_review"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("disputed"),
    ),
    deliveryDueAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_client", ["clientId"])
    .index("by_freelancer", ["freelancerId"])
    .index("by_status", ["status"]),

  milestones: defineTable({
    contractId: v.id("contracts"),
    title: v.string(),
    description: v.string(),
    amount: v.number(),
    dueDate: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("funded"),
      v.literal("submitted"),
      v.literal("revision_requested"),
      v.literal("approved"),
    ),
    submissionNote: v.optional(v.string()),
    attachments: v.array(v.object({ name: v.string(), url: v.string() })),
    order: v.number(),
    createdAt: v.number(),
  }).index("by_contract", ["contractId"]),

  orders: defineTable({
    contractId: v.id("contracts"),
    serviceId: v.optional(v.id("services")),
    clientId: v.id("users"),
    freelancerId: v.id("users"),
    title: v.string(),
    packageName: v.string(),
    amount: v.number(),
    platformFee: v.number(),
    netAmount: v.number(),
    requirements: v.string(),
    deliveryNote: v.optional(v.string()),
    attachments: v.array(v.object({ name: v.string(), url: v.string() })),
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("delivered"),
      v.literal("revision_requested"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("disputed"),
    ),
    dueDate: v.number(),
    createdAt: v.number(),
  })
    .index("by_client", ["clientId"])
    .index("by_freelancer", ["freelancerId"])
    .index("by_contract", ["contractId"])
    .index("by_status", ["status"]),

  conversations: defineTable({
    participantIds: v.array(v.id("users")),
    title: v.optional(v.string()),
    projectId: v.optional(v.id("projects")),
    contractId: v.optional(v.id("contracts")),
    lastMessage: v.optional(v.string()),
    lastMessageAt: v.number(),
    createdAt: v.number(),
  }).index("by_lastMessageAt", ["lastMessageAt"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    body: v.string(),
    attachments: v.array(
      v.object({
        name: v.string(),
        url: v.string(),
        storageId: v.optional(v.id("_storage")),
      }),
    ),
    readBy: v.array(v.id("users")),
    createdAt: v.number(),
  }).index("by_conversation", ["conversationId"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.string(),
    title: v.string(),
    message: v.string(),
    link: v.optional(v.string()),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "read"]),

  transactions: defineTable({
    userId: v.id("users"),
    contractId: v.optional(v.id("contracts")),
    orderId: v.optional(v.id("orders")),
    type: v.union(
      v.literal("payment"),
      v.literal("commission"),
      v.literal("earning"),
      v.literal("withdrawal"),
      v.literal("refund"),
    ),
    amount: v.number(),
    fee: v.number(),
    netAmount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed"),
    ),
    description: v.string(),
    method: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_type", ["type"]),

  withdrawals: defineTable({
    freelancerId: v.id("users"),
    amount: v.number(),
    method: v.union(
      v.literal("bank_transfer"),
      v.literal("upi"),
      v.literal("paypal"),
      v.literal("wise"),
    ),
    destination: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("processing"),
      v.literal("paid"),
      v.literal("rejected"),
    ),
    note: v.optional(v.string()),
    createdAt: v.number(),
    processedAt: v.optional(v.number()),
  })
    .index("by_freelancer", ["freelancerId"])
    .index("by_status", ["status"]),

  reviews: defineTable({
    contractId: v.optional(v.id("contracts")),
    orderId: v.optional(v.id("orders")),
    serviceId: v.optional(v.id("services")),
    authorId: v.id("users"),
    targetId: v.id("users"),
    rating: v.number(),
    comment: v.string(),
    role: v.union(
      v.literal("client_to_freelancer"),
      v.literal("freelancer_to_client"),
    ),
    flagged: v.optional(v.boolean()),
    createdAt: v.number(),
  })
    .index("by_target", ["targetId"])
    .index("by_service", ["serviceId"])
    .index("by_author", ["authorId"]),

  disputes: defineTable({
    contractId: v.optional(v.id("contracts")),
    orderId: v.optional(v.id("orders")),
    openedBy: v.id("users"),
    againstId: v.id("users"),
    reason: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("under_review"),
      v.literal("resolved_client"),
      v.literal("resolved_freelancer"),
      v.literal("dismissed"),
    ),
    resolutionNote: v.optional(v.string()),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
  })
    .index("by_status", ["status"])
    .index("by_openedBy", ["openedBy"]),

  savedFreelancers: defineTable({
    clientId: v.id("users"),
    freelancerId: v.id("users"),
    createdAt: v.number(),
  })
    .index("by_client", ["clientId"])
    .index("by_pair", ["clientId", "freelancerId"]),

  platformSettings: defineTable({
    key: v.string(),
    value: v.string(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  auditLogs: defineTable({
    actorId: v.optional(v.id("users")),
    actorName: v.string(),
    action: v.string(),
    targetType: v.string(),
    targetId: v.optional(v.string()),
    details: v.string(),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),

  contactSubmissions: defineTable({
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
    createdAt: v.number(),
  }),

  testimonials: defineTable({
    quote: v.string(),
    name: v.string(),
    role: v.string(),
    company: v.string(),
    initials: v.string(),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),
});
