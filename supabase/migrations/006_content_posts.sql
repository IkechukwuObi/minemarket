-- ============================================================
-- OreDesk — Migration 006: Auto-publish pipeline (content_posts queue).
-- Holds generated social posts (LinkedIn first, others pluggable) through their
-- lifecycle: draft -> approved -> scheduled -> posted/failed. The Vercel cron at
-- /api/cron/publish picks up scheduled rows whose scheduled_at has passed.
--
-- >>> ACTIVATION: paste this whole file into the Supabase SQL editor and run it.
-- Until then the queue degrades gracefully (the admin Content Queue and the
-- publish server actions return a friendly "table not migrated yet" message).
--
-- Admin-only via RLS, mirroring migration 005_outreach.sql (uses is_admin()).
-- ============================================================

CREATE TABLE IF NOT EXISTS content_posts (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  body             TEXT NOT NULL,
  hashtags         TEXT[] NOT NULL DEFAULT '{}',
  platforms        TEXT[] NOT NULL DEFAULT '{linkedin}',
  status           TEXT NOT NULL DEFAULT 'draft'
                     CHECK (status IN ('draft', 'approved', 'scheduled', 'posted', 'failed')),
  scheduled_at     TIMESTAMPTZ,
  posted_at        TIMESTAMPTZ,
  platform_results JSONB,
  angle            TEXT,
  commodity        TEXT,
  created_by       UUID
);

CREATE INDEX IF NOT EXISTS idx_content_posts_status ON content_posts(status);
CREATE INDEX IF NOT EXISTS idx_content_posts_scheduled_at ON content_posts(scheduled_at);

-- updated_at trigger (reuses update_updated_at_column() from migration 003)
DROP TRIGGER IF EXISTS update_content_posts_updated_at ON content_posts;
CREATE TRIGGER update_content_posts_updated_at
  BEFORE UPDATE ON content_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- RLS — the publish queue is admin-only
-- ============================================================
ALTER TABLE content_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "content_posts_admin_all" ON content_posts
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());
