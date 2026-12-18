import { boolean, integer, jsonb, numeric, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const orgs = pgTable("orgs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  gstin: text("gstin"),
  stateCode: text("state_code").notNull().default("36"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  upiId: text("upi_id"),
  bankDetails: text("bank_details"),
  terms: text("terms"),
  quotePrefix: text("quote_prefix").notNull().default("QT"),
  invoicePrefix: text("invoice_prefix").notNull().default("INV"),
  nextQuote: integer("next_quote").notNull().default(1),
  nextInvoice: integer("next_invoice").notNull().default(1),
  invoiceFy: text("invoice_fy"),
  quoteFy: text("quote_fy"),
  logo: text("logo"),
  onboardingStep: integer("onboarding_step").notNull().default(1),
  onboardingV2: boolean("onboarding_v2").notNull().default(false),
  services: jsonb("services").$type().notNull().default([]),
  plan: text("plan").notNull().default("trial"),
  planRenewsAt: timestamp("plan_renews_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("owner"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const passwordResets = pgTable("password_resets", {
  id: text("id").primaryKey(), // sha256 of the emailed token
  userId: text("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowStart: timestamp("window_start").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  userId: text("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const customers = pgTable("customers", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  gstin: text("gstin"),
  stateCode: text("state_code"),
  address: text("address"),
  tier: text("tier").$type().notNull().default("retail"),
  discountPct: numeric("discount_pct", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull().default("General"),
  mode: text("mode").$type().notNull().default("area"),
  unitLabel: text("unit_label"),
  rateRetail: numeric("rate_retail", { mode: "number" }).notNull().default(0),
  rateDealer: numeric("rate_dealer", { mode: "number" }),
  rateCorporate: numeric("rate_corporate", { mode: "number" }),
  cost: numeric("cost", { mode: "number" }),
  roundTo: numeric("round_to", { mode: "number" }),
  minArea: numeric("min_area", { mode: "number" }),
  minCharge: numeric("min_charge", { mode: "number" }),
  hsn: text("hsn"),
  gstRate: numeric("gst_rate", { mode: "number" }).notNull().default(18),
  machine: text("machine"),
  material: text("material"),
  quality: text("quality"),
  isAddon: boolean("is_addon").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sort: integer("sort").notNull().default(0),
});

export { JOB_STATUSES } from "@/lib/jobs";

export const documents = pgTable("documents", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  kind: text("kind").$type().notNull(),
  number: text("number").notNull(),
  shareToken: text("share_token").notNull(),
  customerId: text("customer_id"),
  customer: jsonb("customer").$type().notNull(),
  date: timestamp("date").notNull().defaultNow(),
  dueDate: timestamp("due_date"),
  status: text("status").notNull().default("draft"),
  jobStatus: text("job_status").$type().notNull().default("new"),
  placeOfSupply: text("place_of_supply").notNull(),
  inputs: jsonb("inputs").$type().notNull(),
  lines: jsonb("lines").$type().notNull(),
  totals: jsonb("totals").$type().notNull(),
  extraDiscount: numeric("extra_discount", { mode: "number" }).notNull().default(0),
  paid: numeric("paid", { mode: "number" }).notNull().default(0),
  notes: text("notes"),
  sourceId: text("source_id"),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  documentId: text("document_id").notNull(),
  amount: numeric("amount", { mode: "number" }).notNull(),
  method: text("method").notNull().default("upi"),
  note: text("note"),
  date: timestamp("date").notNull().defaultNow(),
});
