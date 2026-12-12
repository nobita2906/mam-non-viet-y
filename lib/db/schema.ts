import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const userRole = pgEnum("user_role", ["admin", "editor"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull().default("editor"),
  isActive: boolean("is_active").notNull().default(true),
  canViewRegistrations: boolean("can_view_registrations").notNull().default(false),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    idHash: text("id_hash").notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** key: "email:<email>" hoặc "ip:<ipHash>" */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    success: boolean("success").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("login_attempts_key_time_idx").on(t.key, t.createdAt)],
);

/** Đếm tần suất cho API công khai (serverless không giữ RAM). key vd "reg:<ipHash>" */
export const rateLimitEvents = pgTable(
  "rate_limit_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("rate_limit_key_time_idx").on(t.key, t.createdAt)],
);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  diff: jsonb("diff"),
  createdAt: createdAt(),
});

export const campuses = pgTable("campuses", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
  nickname: text("nickname"),
  addressFull: text("address_full"),
  addressShort: text("address_short"),
  addressBanner: text("address_banner"),
  bannerNote: text("banner_note"),
  facilityTitle: text("facility_title"),
  facilityNote: text("facility_note"),
  footerTitle: text("footer_title"),
  footerNote: text("footer_note"),
  servicesText: text("services_text"),
  openingHours: text("opening_hours"),
  hotlineOverride: text("hotline_override"),
  hotlineLabel: text("hotline_label"),
  formLabel: text("form_label").notNull(),
  formValue: text("form_value").notNull().unique(),
  minAgeMonths: integer("min_age_months"),
  minAgeText: text("min_age_text"),
  mapUrl: text("map_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isEnabled: boolean("is_enabled").notNull().default(true),
  showInForm: boolean("show_in_form").notNull().default(true),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const classGroups = pgTable("class_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  subtitle: text("subtitle"),
  ageLabel: text("age_label"),
  ageMinMonths: integer("age_min_months"),
  ageMaxMonths: integer("age_max_months"),
  emoji: text("emoji"),
  imageMediaId: uuid("image_media_id"),
  description: text("description"),
  footerLabel: text("footer_label"),
  ctaLabel: text("cta_label"),
  color: text("color"),
  sortOrder: integer("sort_order").notNull().default(0),
  isEnabled: boolean("is_enabled").notNull().default(true),
  showCard: boolean("show_card").notNull().default(true),
  showInForm: boolean("show_in_form").notNull().default(true),
  formLabel: text("form_label").notNull(),
  formValue: text("form_value").notNull().unique(),
  campusIds: jsonb("campus_ids").$type<string[]>(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const registrationStatus = pgEnum("registration_status", [
  "new",
  "contacted",
  "visited",
  "trial",
  "enrolled",
  "cancelled",
  "spam",
]);

export const registrations = pgTable(
  "registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    parentName: text("parent_name").notNull(),
    childInfo: text("child_info"),
    campusId: uuid("campus_id").references(() => campuses.id, { onDelete: "set null" }),
    campusLabel: text("campus_label"),
    classGroupId: uuid("class_group_id").references(() => classGroups.id, { onDelete: "set null" }),
    classLabel: text("class_label"),
    phone: text("phone").notNull(),
    email: text("email"),
    status: registrationStatus("status").notNull().default("new"),
    note: text("note"),
    assignedToId: uuid("assigned_to_id").references(() => users.id, { onDelete: "set null" }),
    contactedAt: timestamp("contacted_at", { withTimezone: true }),
    source: jsonb("source").$type<Record<string, string>>(),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    notifyChannel: text("notify_channel"),
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    notifyError: text("notify_error"),
    consentText: text("consent_text"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("registrations_created_idx").on(t.createdAt),
    index("registrations_status_idx").on(t.status),
  ],
);

export type User = typeof users.$inferSelect;
export type Registration = typeof registrations.$inferSelect;
export type Campus = typeof campuses.$inferSelect;
export type ClassGroup = typeof classGroups.$inferSelect;
export const REGISTRATION_STATUSES = registrationStatus.enumValues;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];
