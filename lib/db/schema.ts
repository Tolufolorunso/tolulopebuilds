import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const ENQUIRY_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "proposal_sent",
  "in_progress",
  "won",
  "lost",
  "archived",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const PROJECT_TYPES = ["client", "concept", "internal"] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    company: text("company"),
    country: text("country").notNull(),
    service: text("service").notNull(),
    budgetRange: text("budget_range"),
    projectDescription: text("project_description").notNull(),
    timeline: text("timeline"),
    referralSource: text("referral_source"),
    status: text("status").notNull().default("new"),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (table) => [
    index("enquiries_created_at_idx").on(table.createdAt),
    index("enquiries_status_idx").on(table.status),
    index("enquiries_service_idx").on(table.service),
    index("enquiries_email_idx").on(table.email),
    // Keep literal SQL list aligned with ENQUIRY_STATUSES for stable Drizzle Kit snapshots.
    check(
      "enquiries_status_check",
      sql`${table.status} in ('new', 'reviewing', 'contacted', 'proposal_sent', 'in_progress', 'won', 'lost', 'archived')`
    ),
  ]
);

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  authUserId: text("auth_user_id").notNull().unique(),
  email: text("email").notNull().unique(),
  displayName: text("display_name"),
  role: text("role").notNull().default("owner"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    summary: text("summary").notNull(),
    description: text("description"),
    category: text("category").notNull(),
    projectType: text("project_type").notNull(),
    coverImageUrl: text("cover_image_url"),
    gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
    technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("projects_category_idx").on(table.category),
    index("projects_public_order_idx").on(
      table.isPublished,
      table.isFeatured,
      table.displayOrder
    ),
    // Keep literal SQL list aligned with PROJECT_TYPES for stable Drizzle Kit snapshots.
    check(
      "projects_type_check",
      sql`${table.projectType} in ('client', 'concept', 'internal')`
    ),
  ]
);

export const services = pgTable(
  "services",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description").notNull(),
    description: text("description"),
    deliverables: jsonb("deliverables").$type<string[]>().notNull().default([]),
    isVisible: boolean("is_visible").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("services_visible_order_idx").on(table.isVisible, table.displayOrder),
  ]
);

export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    studioName: text("studio_name").notNull().default("Tolulopebuilds"),
    contactEmail: text("contact_email"),
    whatsappNumber: text("whatsapp_number"),
    socialLinks: jsonb("social_links")
      .$type<Record<string, string>>()
      .notNull()
      .default({}),
    defaultMetaTitle: text("default_meta_title"),
    defaultMetaDescription: text("default_meta_description"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [check("site_settings_singleton_check", sql`${table.id} = 1`)]
);

export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    adminUserId: uuid("admin_user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "restrict" }),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    action: text("action").notNull(),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("audit_events_created_at_idx").on(table.createdAt)]
);
