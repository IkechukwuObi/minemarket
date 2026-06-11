-- ============================================================
-- OreDesk — Migration 005: Outreach engine (prospects, campaigns,
-- message log, suppression/opt-out). Admin-only. POPIA-aware:
-- suppression list is checked before every send; opt-outs are permanent.
-- ============================================================

-- Enums (idempotent)
DO $$ BEGIN CREATE TYPE outreach_segment AS ENUM ('operator', 'buyer', 'investor'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE outreach_consent AS ENUM ('none', 'opted_in', 'opted_out'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE outreach_channel AS ENUM ('email', 'phone', 'whatsapp', 'sms'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE outreach_prospect_status AS ENUM ('new', 'in_sequence', 'replied', 'meeting', 'converted', 'unqualified', 'suppressed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE outreach_campaign_status AS ENUM ('draft', 'active', 'paused', 'done'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE outreach_message_status AS ENUM ('queued', 'sent', 'failed', 'bounced', 'opened', 'replied'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Prospects (every SA mine / operator / investor we intend to reach)
CREATE TABLE IF NOT EXISTS outreach_prospects (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mine_id          UUID REFERENCES mines(id) ON DELETE SET NULL,
  segment          outreach_segment NOT NULL DEFAULT 'operator',
  company_name     TEXT NOT NULL,
  contact_name     TEXT,
  role_title       TEXT,
  email            TEXT,
  phone            TEXT,
  whatsapp         TEXT,
  province         TEXT,
  commodities      TEXT[] NOT NULL DEFAULT '{}',
  tier             INTEGER NOT NULL DEFAULT 2,           -- 1 majors, 2 mid/junior, 3 small/emerging
  source           TEXT,                                 -- e.g. 'DMRE SAMRAD', 'company website'
  source_url       TEXT,
  lawful_basis     TEXT,                                 -- POPIA basis recorded per prospect
  consent_status   outreach_consent NOT NULL DEFAULT 'none',
  status           outreach_prospect_status NOT NULL DEFAULT 'new',
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_prospects_status ON outreach_prospects(status);
CREATE INDEX IF NOT EXISTS idx_prospects_segment ON outreach_prospects(segment);
CREATE UNIQUE INDEX IF NOT EXISTS uq_prospects_email ON outreach_prospects(lower(email)) WHERE email IS NOT NULL;

-- Campaigns (a sequence applied to a segment)
CREATE TABLE IF NOT EXISTS outreach_campaigns (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  segment          outreach_segment NOT NULL DEFAULT 'operator',
  sequence_key     TEXT NOT NULL,                        -- maps to lib/outreach/templates.ts
  channel          outreach_channel NOT NULL DEFAULT 'email',
  status           outreach_campaign_status NOT NULL DEFAULT 'draft',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Message log (one row per message attempt per prospect/step)
CREATE TABLE IF NOT EXISTS outreach_messages (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id      UUID NOT NULL REFERENCES outreach_prospects(id) ON DELETE CASCADE,
  campaign_id      UUID REFERENCES outreach_campaigns(id) ON DELETE SET NULL,
  step_order       INTEGER NOT NULL DEFAULT 1,
  channel          outreach_channel NOT NULL DEFAULT 'email',
  subject          TEXT,
  body             TEXT,
  status           outreach_message_status NOT NULL DEFAULT 'queued',
  provider_id      TEXT,
  error            TEXT,
  sent_at          TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_prospect ON outreach_messages(prospect_id);
CREATE INDEX IF NOT EXISTS idx_messages_status ON outreach_messages(status);

-- Suppression / opt-out list (checked before EVERY send; permanent)
CREATE TABLE IF NOT EXISTS outreach_suppression (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email            TEXT,
  phone            TEXT,
  reason           TEXT NOT NULL DEFAULT 'opted_out',    -- opted_out | bounced | complaint | manual
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_suppression_email ON outreach_suppression(lower(email)) WHERE email IS NOT NULL;

-- updated_at trigger for prospects (reuses update_updated_at_column() from migration 003)
DROP TRIGGER IF EXISTS update_prospects_updated_at ON outreach_prospects;
CREATE TRIGGER update_prospects_updated_at
  BEFORE UPDATE ON outreach_prospects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- RLS — outreach data is admin-only
-- ============================================================
ALTER TABLE outreach_prospects   ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_campaigns   ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_suppression ENABLE ROW LEVEL SECURITY;

CREATE POLICY "outreach_prospects_admin_all"   ON outreach_prospects   FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "outreach_campaigns_admin_all"   ON outreach_campaigns   FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "outreach_messages_admin_all"    ON outreach_messages    FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "outreach_suppression_admin_all" ON outreach_suppression FOR ALL USING (is_admin()) WITH CHECK (is_admin());
