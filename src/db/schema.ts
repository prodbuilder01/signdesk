import { boolean, integer, jsonb, numeric, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { LineInput, PricedLine, DocTotals, Tier, PricingMode } from "@/lib/pricing";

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
  onboardingStep: integer("onboarding_step").notNull().default(1),
  services: jsonb("services").$type<string[]>().notNull().default([]),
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
  tier: text("tier").$type<Tier>().notNull().default("retail"),
  discountPct: numeric("discount_pct", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull().default("General"),
  mode: text("mode").$type<PricingMode>().notNull().default("area"),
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

export type DocKind = "quote" | "invoice";
export const JOB_STATUSES = ["new", "design", "printing", "fabrication", "ready", "delivered"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export interface CustomerSnapshot {
  id?: string;
  name: string;
  phone?: string | null;
  gstin?: string | null;
  address?: string | null;
  stateCode?: string | null;
  tier: Tier;
  discountPct?: number;
}

export const documents = pgTable("documents", {
  id: text("id").primaryKey(),
  orgId: text("org_id").notNull(),
  kind: text("kind").$type<DocKind>().notNull(),
  number: text("number").notNull(),
  shareToken: text("share_token").notNull(),
  customerId: text("customer_id"),
  customer: jsonb("customer").$type<CustomerSnapshot>().notNull(),
  date: timestamp("date").notNull().defaultNow(),
  dueDate: timestamp("due_date"),
  status: text("status").notNull().default("draft"),
  jobStatus: text("job_status").$type<JobStatus>().notNull().default("new"),
  placeOfSupply: text("place_of_supply").notNull(),
  inputs: jsonb("inputs").$type<LineInput[]>().notNull(),
  lines: jsonb("lines").$type<PricedLine[]>().notNull(),
  totals: jsonb("totals").$type<DocTotals>().notNull(),
  extraDiscount: numeric("extra_discount", { mode: "number" }).notNull().default(0),
  paid: numeric("paid", { mode: "number" }).notNull().default(0),
  notes: text("notes"),
  sourceId: text("source_id"),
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

export type Org = typeof orgs.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type Doc = typeof documents.$inferSelect;
export type Payment = typeof payments.$inferSelect;
