/** Idempotent schema bootstrap — each entry runs as its own statement. */
export const BOOTSTRAP_SQL = [
  `CREATE TABLE IF NOT EXISTS orgs (
    id text PRIMARY KEY, name text NOT NULL, gstin text, state_code text NOT NULL DEFAULT '36',
    address text, phone text, email text, upi_id text, bank_details text, terms text,
    quote_prefix text NOT NULL DEFAULT 'QT', invoice_prefix text NOT NULL DEFAULT 'INV',
    next_quote integer NOT NULL DEFAULT 1, next_invoice integer NOT NULL DEFAULT 1,
    plan text NOT NULL DEFAULT 'trial', plan_renews_at timestamp,
    created_at timestamp NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY, org_id text NOT NULL, email text NOT NULL UNIQUE, name text NOT NULL,
    password_hash text NOT NULL, role text NOT NULL DEFAULT 'owner',
    created_at timestamp NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id text PRIMARY KEY, user_id text NOT NULL, expires_at timestamp NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS customers (
    id text PRIMARY KEY, org_id text NOT NULL, name text NOT NULL, phone text, email text, gstin text,
    state_code text, address text, tier text NOT NULL DEFAULT 'retail',
    discount_pct numeric NOT NULL DEFAULT 0, created_at timestamp NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS customers_org ON customers(org_id)`,
  `CREATE TABLE IF NOT EXISTS products (
    id text PRIMARY KEY, org_id text NOT NULL, name text NOT NULL, category text NOT NULL DEFAULT 'General',
    mode text NOT NULL DEFAULT 'area', unit_label text, rate_retail numeric NOT NULL DEFAULT 0,
    rate_dealer numeric, rate_corporate numeric, cost numeric, round_to numeric, min_area numeric,
    min_charge numeric, hsn text, gst_rate numeric NOT NULL DEFAULT 18, machine text, material text,
    quality text, is_addon boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true,
    sort integer NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS products_org ON products(org_id)`,
  `CREATE TABLE IF NOT EXISTS documents (
    id text PRIMARY KEY, org_id text NOT NULL, kind text NOT NULL, number text NOT NULL,
    share_token text NOT NULL, customer_id text, customer jsonb NOT NULL,
    date timestamp NOT NULL DEFAULT now(), due_date timestamp, status text NOT NULL DEFAULT 'draft',
    job_status text NOT NULL DEFAULT 'new', place_of_supply text NOT NULL, inputs jsonb NOT NULL,
    lines jsonb NOT NULL, totals jsonb NOT NULL, extra_discount numeric NOT NULL DEFAULT 0,
    paid numeric NOT NULL DEFAULT 0, notes text, source_id text,
    created_at timestamp NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS documents_org ON documents(org_id, kind)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS documents_share ON documents(share_token)`,
  `CREATE TABLE IF NOT EXISTS payments (
    id text PRIMARY KEY, org_id text NOT NULL, document_id text NOT NULL, amount numeric NOT NULL,
    method text NOT NULL DEFAULT 'upi', note text, date timestamp NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS payments_doc ON payments(document_id)`,
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS onboarding_step integer NOT NULL DEFAULT 1`,
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS services jsonb NOT NULL DEFAULT '[]'::jsonb`,
  // v2 onboarding: 5 steps (done = 6). Bump orgs that finished the old 4-step flow, once.
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS logo text`,
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS onboarding_v2 boolean NOT NULL DEFAULT false`,
  `UPDATE orgs SET onboarding_step = CASE WHEN onboarding_step >= 5 THEN 6 ELSE onboarding_step END, onboarding_v2 = true WHERE onboarding_v2 = false`,
  // Fabrication was removed as a job-board stage — those jobs go back to Printing.
  `UPDATE documents SET job_status = 'printing' WHERE job_status = 'fabrication'`,
  // --- Trust & money basics (Dec 2026) ---
  // 2. Invoices are cancelled, never deleted
  `ALTER TABLE documents ADD COLUMN IF NOT EXISTS cancelled_at timestamp`,
  `ALTER TABLE documents ADD COLUMN IF NOT EXISTS cancel_reason text`,
  `CREATE UNIQUE INDEX IF NOT EXISTS documents_org_number ON documents(org_id, kind, number)`,
  // 3. Numbering restarts every financial year (April). Existing counters belong to the current FY.
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS invoice_fy text`,
  `ALTER TABLE orgs ADD COLUMN IF NOT EXISTS quote_fy text`,
  // 1. Password reset tokens (stored hashed)
  `CREATE TABLE IF NOT EXISTS password_resets (
    id text PRIMARY KEY, user_id text NOT NULL, expires_at timestamp NOT NULL, used_at timestamp,
    created_at timestamp NOT NULL DEFAULT now())`,
  // 7. Login / reset attempt throttling
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key text PRIMARY KEY, count integer NOT NULL DEFAULT 0, window_start timestamp NOT NULL DEFAULT now())`,
];
