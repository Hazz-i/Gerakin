-- Gerakin PostgreSQL 17 Schema (pola YourClip, tanpa Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS _migrations (
  name TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plans (
  slug TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  price_idr BIGINT NOT NULL DEFAULT 0,
  strike_price_idr BIGINT,
  duration_days INT,
  limits JSONB NOT NULL DEFAULT '{}'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT,
  plan_slug TEXT NOT NULL REFERENCES plans(slug) DEFAULT 'trial',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  expires_at TIMESTAMPTZ,
  credits INT NOT NULL DEFAULT 0,
  token_balance BIGINT NOT NULL DEFAULT 0,
  ref_code TEXT,
  offer_code TEXT,
  limits_override JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS price_offers (
  code TEXT PRIMARY KEY,
  headline TEXT NOT NULL,
  show_price BOOLEAN NOT NULL DEFAULT FALSE,
  lifetime_price BIGINT NOT NULL DEFAULT 149000,
  lifetime_strike BIGINT DEFAULT 499000,
  monthly_price BIGINT NOT NULL DEFAULT 57000,
  weekly_price BIGINT NOT NULL DEFAULT 29000,
  daily_price BIGINT NOT NULL DEFAULT 9000,
  credit_packs JSONB NOT NULL DEFAULT '[]'::jsonb,
  promo_mode TEXT NOT NULL DEFAULT 'evergreen' CHECK (promo_mode IN ('date', 'evergreen')),
  promo_ends_at TIMESTAMPTZ,
  promo_hours INT NOT NULL DEFAULT 24,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  plan_slug TEXT NOT NULL,
  amount BIGINT NOT NULL CHECK (amount > 0),
  base_amount BIGINT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'cancelled', 'failed')),
  provider TEXT NOT NULL DEFAULT 'gopay_qris',
  provider_qris_id TEXT NOT NULL,
  provider_transaction_ref TEXT UNIQUE NOT NULL,
  qr_code TEXT NOT NULL,
  qr_url TEXT NOT NULL DEFAULT '',
  provider_transaction_id TEXT,
  ref_code TEXT,
  simulated BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payment_orders_user_idx ON payment_orders(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  code TEXT UNIQUE NOT NULL,
  wa_number TEXT NOT NULL,
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account TEXT NOT NULL DEFAULT '',
  ewallet TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  clicks INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS affiliate_sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES payment_orders(id) ON DELETE CASCADE,
  buyer_email TEXT NOT NULL,
  product TEXT NOT NULL,
  amount_idr BIGINT NOT NULL,
  commission_idr BIGINT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  scene_count INT NOT NULL DEFAULT 0,
  duration_sec NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS projects_user_idx ON projects(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS user_keys (
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('gemini', 'claude')),
  ciphertext TEXT NOT NULL,
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  last4 TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, provider)
);

CREATE TABLE IF NOT EXISTS usage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('export', 'ai', 'tts', 'transcribe')),
  amount INT NOT NULL DEFAULT 1,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS usage_events_user_day_idx ON usage_events(user_id, kind, day);

CREATE TABLE IF NOT EXISTS quota_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  amount INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'committed', 'released')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(user_id) ON DELETE SET NULL,
  email TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL CHECK (kind IN ('saran', 'masalah', 'lainnya')),
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru' CHECK (status IN ('baru', 'dibaca', 'direncanakan', 'selesai')),
  page TEXT NOT NULL DEFAULT '#/',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS updates (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('baru', 'lebih-baik', 'perbaikan')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prompt_shares (
  id TEXT PRIMARY KEY,
  prompt TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_settings (
  id INT PRIMARY KEY DEFAULT 1,
  wa_admin TEXT NOT NULL DEFAULT '6281234567890',
  flags JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
