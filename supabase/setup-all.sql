-- OreDesk - combined setup (001-004). Paste into Supabase SQL Editor and Run.

-- ============================================================
-- 001_enums.sql
-- ============================================================
-- ============================================================
-- OreDesk — Migration 001: Custom Enums & Types
-- ============================================================

-- Mine characteristics
CREATE TYPE mine_type_enum AS ENUM (
  'open_cast', 'underground', 'alluvial', 'artisanal', 'other'
);

CREATE TYPE nearest_port_enum AS ENUM (
  'Richards Bay', 'Durban', 'Cape Town', 'Port Elizabeth', 'Saldanha Bay', 'East London'
);

CREATE TYPE eia_status_enum AS ENUM (
  'EIA Approved', 'EIA Pending', 'Not Required', 'Unknown'
);

CREATE TYPE verification_tier_enum AS ENUM (
  'registered', 'verified', 'fully_verified'
);

CREATE TYPE listing_tier_enum AS ENUM (
  'free', 'featured', 'premium'
);

CREATE TYPE mine_status_enum AS ENUM (
  'pending', 'approved', 'rejected'
);

-- Enquiries
CREATE TYPE buyer_type_enum AS ENUM (
  'smelter', 'refinery', 'trading_house', 'manufacturer',
  'government', 'investment_fund', 'other'
);

CREATE TYPE deal_desk_status_enum AS ENUM (
  'pending', 'operator_called', 'buyer_updated', 'intro_scheduled',
  'connected', 'not_interested', 'no_response'
);

CREATE TYPE enquiry_status_enum AS ENUM (
  'unread', 'read', 'responded'
);

-- Tenders
CREATE TYPE tender_status_enum AS ENUM (
  'pending', 'open', 'closing_soon', 'closed'
);

CREATE TYPE frequency_enum AS ENUM (
  'once-off', 'monthly', 'quarterly', 'ongoing'
);

CREATE TYPE destination_type_enum AS ENUM (
  'domestic', 'export', 'both'
);

CREATE TYPE poster_type_enum AS ENUM (
  'private_company', 'soe', 'government', 'cooperative'
);

CREATE TYPE contact_preference_enum AS ENUM (
  'platform_only', 'use_tender_doc'
);

CREATE TYPE tender_response_status_enum AS ENUM (
  'submitted', 'reviewed', 'shortlisted', 'declined'
);

-- Users
CREATE TYPE user_type_enum AS ENUM (
  'buyer', 'seller', 'admin', 'broker'
);

CREATE TYPE subscription_tier_enum AS ENUM (
  'free', 'featured', 'premium', 'private_network'
);

CREATE TYPE subscription_status_enum AS ENUM (
  'active', 'inactive', 'cancelled'
);

-- Deal Rooms
CREATE TYPE deal_room_status_enum AS ENUM (
  'active', 'nda_signed', 'spec_agreed', 'price_agreed', 'closed', 'expired'
);

-- Reports
CREATE TYPE report_type_enum AS ENUM (
  'weekly', 'monthly', 'quarterly'
);


-- ============================================================
-- 002_tables.sql
-- ============================================================
-- ============================================================
-- OreDesk — Migration 002: All Tables
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Auto-increment sequence for tender reference numbers
CREATE SEQUENCE IF NOT EXISTS tender_reference_seq START 1;

-- ============================================================
-- TABLE: users_profile
-- Extends auth.users with role and business info
-- ============================================================
CREATE TABLE users_profile (
  id                      UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                   TEXT,
  name                    TEXT,
  company_name            TEXT,
  company_registration    TEXT,
  user_type               user_type_enum          NOT NULL DEFAULT 'buyer',
  verification_tier       verification_tier_enum  NOT NULL DEFAULT 'registered',
  subscription_tier       subscription_tier_enum  NOT NULL DEFAULT 'free',
  subscription_status     subscription_status_enum,
  stripe_customer_id      TEXT,
  payfast_subscription_id TEXT,
  preferred_commodities   TEXT[]                  NOT NULL DEFAULT '{}',
  country                 TEXT                    DEFAULT 'South Africa',
  created_at              TIMESTAMPTZ             NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: mines
-- Core listing record for a mining operation
-- ============================================================
CREATE TABLE mines (
  id                              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Ownership
  owner_id                        UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Basic Info
  name                            TEXT            NOT NULL,
  operator_name                   TEXT            NOT NULL,
  mineral_types                   TEXT[]          NOT NULL DEFAULT '{}',
  province                        TEXT,
  mine_type                       mine_type_enum,
  description                     TEXT,

  -- Production
  monthly_production_tonnes       NUMERIC,
  production_unit                 TEXT,
  ore_grade                       TEXT,

  -- Pricing
  indicative_price_range_zar      TEXT,
  indicative_price_range_usd      TEXT,

  -- Compliance & Verification
  dmpr_number                     TEXT,
  dmpr_verified                   BOOLEAN         NOT NULL DEFAULT FALSE,
  eia_status                      eia_status_enum,
  water_use_licence               BOOLEAN,
  iso_certifications              TEXT[]          NOT NULL DEFAULT '{}',
  bee_level                       TEXT,
  conflict_free_declaration       BOOLEAN,
  community_development_programme BOOLEAN,

  -- Logistics
  nearest_port                    nearest_port_enum,
  distance_to_port_km             NUMERIC,
  transport_mode                  TEXT[]          NOT NULL DEFAULT '{}',

  -- Export
  has_international_export        BOOLEAN         NOT NULL DEFAULT FALSE,
  annual_export_volume_tonnes     NUMERIC,
  preferred_shipping_terms        TEXT[]          NOT NULL DEFAULT '{}',
  invoice_currency                TEXT[]          NOT NULL DEFAULT '{}',
  international_enquiries_welcome BOOLEAN         NOT NULL DEFAULT TRUE,

  -- Contact
  english_speaking_contact        BOOLEAN,
  other_languages                 TEXT[]          NOT NULL DEFAULT '{}',
  preferred_contact_method        TEXT,
  best_contact_hours_sast         TEXT,

  -- Media
  mine_photos                     TEXT[]          NOT NULL DEFAULT '{}',

  -- Listing & Status
  verification_tier               verification_tier_enum NOT NULL DEFAULT 'registered',
  listing_tier                    listing_tier_enum      NOT NULL DEFAULT 'free',
  featured                        BOOLEAN         NOT NULL DEFAULT FALSE,
  status                          mine_status_enum       NOT NULL DEFAULT 'pending',

  -- Engagement Metrics
  total_enquiries_received        INTEGER         NOT NULL DEFAULT 0,
  total_enquiries_responded       INTEGER         NOT NULL DEFAULT 0,

  -- Timestamps
  created_at                      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at                      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: enquiries
-- Buyer enquiries sent to mine operators
-- ============================================================
CREATE TABLE enquiries (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mine_id                     UUID NOT NULL REFERENCES mines(id) ON DELETE CASCADE,
  buyer_id                    UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Buyer Details
  buyer_name                  TEXT            NOT NULL,
  buyer_email                 TEXT            NOT NULL,
  buyer_phone                 TEXT,
  buyer_company               TEXT,
  buyer_company_registration  TEXT,
  buyer_country               TEXT            NOT NULL DEFAULT 'South Africa',
  buyer_type                  buyer_type_enum,

  -- Enquiry Content
  message                     TEXT,
  monthly_volume_needed       NUMERIC,
  mineral_interest            TEXT,
  preferred_shipping_terms    TEXT[]          NOT NULL DEFAULT '{}',
  preferred_currency          TEXT,
  required_certifications     TEXT[]          NOT NULL DEFAULT '{}',
  preferred_contract_length   TEXT,

  -- Status
  deal_desk_status            deal_desk_status_enum NOT NULL DEFAULT 'pending',
  status                      enquiry_status_enum   NOT NULL DEFAULT 'unread',
  admin_notes                 TEXT,

  -- Timestamps
  enquired_at                 TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  created_at                  TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: tenders
-- Commodity procurement tenders posted by buyers
-- ============================================================
CREATE TABLE tenders (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  poster_id           UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Auto-generated reference number: MM-TDR-0001
  reference_number    TEXT UNIQUE DEFAULT (
    'MM-TDR-' || LPAD(NEXTVAL('tender_reference_seq')::TEXT, 4, '0')
  ),

  -- Tender Details
  title               TEXT            NOT NULL,
  commodity_type      TEXT,
  quantity            NUMERIC,
  quantity_unit       TEXT,
  frequency           frequency_enum,
  delivery_terms      TEXT,
  destination_type    destination_type_enum,
  destination_country TEXT,
  closing_date        DATE,
  poster_type         poster_type_enum,
  pdf_url             TEXT,
  contact_preference  contact_preference_enum,

  -- Status & Engagement
  status              tender_status_enum NOT NULL DEFAULT 'pending',
  responses_count     INTEGER            NOT NULL DEFAULT 0,

  created_at          TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: tender_responses
-- Seller responses to posted tenders
-- ============================================================
CREATE TABLE tender_responses (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tender_id               UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  seller_id               UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  commodity_grade         TEXT,
  quantity_available      NUMERIC,
  available_from          DATE,
  price_indication        TEXT,
  price_currency          TEXT,
  delivery_terms          TEXT,
  mine_province           TEXT,
  certifications_available TEXT[]        NOT NULL DEFAULT '{}',
  additional_notes        TEXT,

  status                  tender_response_status_enum NOT NULL DEFAULT 'submitted',
  created_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: deal_rooms
-- Private negotiation spaces created between buyer and seller
-- ============================================================
CREATE TABLE deal_rooms (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enquiry_id       UUID REFERENCES enquiries(id) ON DELETE SET NULL,
  buyer_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  seller_id        UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  status           deal_room_status_enum NOT NULL DEFAULT 'active',
  expires_at       TIMESTAMPTZ           NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  last_activity_at TIMESTAMPTZ           NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ           NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: deal_room_messages
-- Chat messages within a deal room
-- ============================================================
CREATE TABLE deal_room_messages (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_room_id   UUID NOT NULL REFERENCES deal_rooms(id) ON DELETE CASCADE,
  sender_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  message_text   TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: deal_room_documents
-- Files uploaded within a deal room (NDAs, specs, etc.)
-- ============================================================
CREATE TABLE deal_room_documents (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_room_id   UUID NOT NULL REFERENCES deal_rooms(id) ON DELETE CASCADE,
  uploader_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  file_name      TEXT,
  file_url       TEXT,
  file_type      TEXT,
  uploaded_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: commodity_alerts
-- Buyer alert subscriptions for new mine listings
-- ============================================================
CREATE TABLE commodity_alerts (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  commodity_type       TEXT,
  province_filter      TEXT,
  min_quantity_tonnes  NUMERIC,
  active               BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: reports
-- Published market intelligence reports (PDF)
-- ============================================================
CREATE TABLE reports (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_type  report_type_enum,
  period_label TEXT,
  pdf_url      TEXT,
  published_at TIMESTAMPTZ,
  is_premium   BOOLEAN NOT NULL DEFAULT FALSE
);

-- ============================================================
-- TABLE: insight_videos
-- Educational/market insight video content
-- ============================================================
CREATE TABLE insight_videos (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  youtube_video_id TEXT,
  category         TEXT,
  description      TEXT,
  featured         BOOLEAN NOT NULL DEFAULT FALSE,
  published_date   DATE,
  active           BOOLEAN NOT NULL DEFAULT TRUE
);


-- ============================================================
-- 003_functions_triggers.sql
-- ============================================================
-- ============================================================
-- OreDesk — Migration 003: Functions & Triggers
-- ============================================================

-- ============================================================
-- FUNCTION: is_admin()
-- Returns true if the current authenticated user has admin role
-- Used as a security definer so RLS policies can call it safely
-- ============================================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users_profile
    WHERE id = auth.uid()
      AND user_type = 'admin'
  );
$$;

-- ============================================================
-- FUNCTION: update_updated_at_column()
-- Automatically sets updated_at = NOW() on row update
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply updated_at trigger to mines table
CREATE TRIGGER update_mines_updated_at
  BEFORE UPDATE ON mines
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- FUNCTION: handle_new_user()
-- Auto-creates a users_profile row when a new auth user signs up
-- Reads name from raw_user_meta_data if provided during signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users_profile (
    id,
    email,
    name,
    user_type,
    country,
    created_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(
      (NEW.raw_user_meta_data->>'user_type')::user_type_enum,
      'buyer'
    ),
    COALESCE(NEW.raw_user_meta_data->>'country', 'South Africa'),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Fire after every new auth.users insert (signup)
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- FUNCTION: increment_mine_enquiry_count()
-- Increments total_enquiries_received on the referenced mine
-- when a new enquiry is inserted
-- ============================================================
CREATE OR REPLACE FUNCTION increment_mine_enquiry_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE mines
  SET total_enquiries_received = total_enquiries_received + 1
  WHERE id = NEW.mine_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_enquiry_created
  AFTER INSERT ON enquiries
  FOR EACH ROW EXECUTE FUNCTION increment_mine_enquiry_count();

-- ============================================================
-- FUNCTION: increment_tender_responses_count()
-- Increments responses_count on the referenced tender
-- when a new tender response is inserted
-- ============================================================
CREATE OR REPLACE FUNCTION increment_tender_responses_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE tenders
  SET responses_count = responses_count + 1
  WHERE id = NEW.tender_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_tender_response_created
  AFTER INSERT ON tender_responses
  FOR EACH ROW EXECUTE FUNCTION increment_tender_responses_count();

-- ============================================================
-- FUNCTION: update_deal_room_activity()
-- Updates last_activity_at on a deal room when a message is sent
-- ============================================================
CREATE OR REPLACE FUNCTION update_deal_room_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE deal_rooms
  SET last_activity_at = NOW()
  WHERE id = NEW.deal_room_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_deal_room_message
  AFTER INSERT ON deal_room_messages
  FOR EACH ROW EXECUTE FUNCTION update_deal_room_activity();


-- ============================================================
-- 004_rls_policies.sql
-- ============================================================
-- ============================================================
-- OreDesk — Migration 004: Row Level Security Policies
-- ============================================================
-- All tables have RLS enabled.
-- Rule summary:
--   - Public (unauthenticated): read approved mines, open/closing_soon tenders,
--     free reports, active insight videos
--   - Authenticated users: create enquiries, read own profile/deals/alerts
--   - Mine owners: read/edit their own mine listings
--   - Tender posters: read/edit their own tenders and responses to them
--   - Deal room participants (buyer + seller): full access to their room
--   - Admins: unrestricted SELECT, INSERT, UPDATE, DELETE on all tables
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE mines               ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries           ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenders             ENABLE ROW LEVEL SECURITY;
ALTER TABLE tender_responses    ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_profile       ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_rooms          ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_room_messages  ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_room_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE commodity_alerts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports             ENABLE ROW LEVEL SECURITY;
ALTER TABLE insight_videos      ENABLE ROW LEVEL SECURITY;

-- ==============================================================
-- MINES
-- ==============================================================

-- Public: browse approved mines
CREATE POLICY "mines_public_read_approved"
  ON mines FOR SELECT
  USING (status = 'approved');

-- Mine owner: read own listings regardless of status
CREATE POLICY "mines_owner_read_own"
  ON mines FOR SELECT
  USING (owner_id = auth.uid());

-- Admin: read everything
CREATE POLICY "mines_admin_read_all"
  ON mines FOR SELECT
  USING (is_admin());

-- Seller / admin: create a mine listing
CREATE POLICY "mines_seller_insert"
  ON mines FOR INSERT
  WITH CHECK (
    auth.uid() = owner_id
    AND EXISTS (
      SELECT 1 FROM users_profile
      WHERE id = auth.uid()
        AND user_type IN ('seller', 'admin')
    )
  );

-- Mine owner: update own listing
CREATE POLICY "mines_owner_update"
  ON mines FOR UPDATE
  USING (owner_id = auth.uid());

-- Admin: update any listing (e.g. approve/reject)
CREATE POLICY "mines_admin_update"
  ON mines FOR UPDATE
  USING (is_admin());

-- Admin: delete any listing
CREATE POLICY "mines_admin_delete"
  ON mines FOR DELETE
  USING (is_admin());

-- ==============================================================
-- ENQUIRIES
-- ==============================================================

-- Buyer: read own enquiries
CREATE POLICY "enquiries_buyer_read_own"
  ON enquiries FOR SELECT
  USING (buyer_id = auth.uid());

-- Mine owner: read enquiries submitted for their mines
CREATE POLICY "enquiries_mine_owner_read"
  ON enquiries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM mines
      WHERE mines.id = enquiries.mine_id
        AND mines.owner_id = auth.uid()
    )
  );

-- Admin: read all enquiries
CREATE POLICY "enquiries_admin_read_all"
  ON enquiries FOR SELECT
  USING (is_admin());

-- Any authenticated user: submit an enquiry
CREATE POLICY "enquiries_authenticated_insert"
  ON enquiries FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Buyer: update own enquiry (e.g. cancel)
CREATE POLICY "enquiries_buyer_update"
  ON enquiries FOR UPDATE
  USING (buyer_id = auth.uid());

-- Admin: update any enquiry (deal desk status, notes)
CREATE POLICY "enquiries_admin_update"
  ON enquiries FOR UPDATE
  USING (is_admin());

-- Admin: delete enquiries
CREATE POLICY "enquiries_admin_delete"
  ON enquiries FOR DELETE
  USING (is_admin());

-- ==============================================================
-- TENDERS
-- ==============================================================

-- Public: read open / closing soon tenders
CREATE POLICY "tenders_public_read_open"
  ON tenders FOR SELECT
  USING (status IN ('open', 'closing_soon'));

-- Poster: read own tenders (any status)
CREATE POLICY "tenders_poster_read_own"
  ON tenders FOR SELECT
  USING (poster_id = auth.uid());

-- Admin: read all tenders
CREATE POLICY "tenders_admin_read_all"
  ON tenders FOR SELECT
  USING (is_admin());

-- Authenticated users: post a tender
CREATE POLICY "tenders_authenticated_insert"
  ON tenders FOR INSERT
  WITH CHECK (auth.uid() = poster_id);

-- Poster: update own tender
CREATE POLICY "tenders_poster_update"
  ON tenders FOR UPDATE
  USING (poster_id = auth.uid());

-- Admin: update any tender (approve/reject/close)
CREATE POLICY "tenders_admin_update"
  ON tenders FOR UPDATE
  USING (is_admin());

-- Admin: delete tenders
CREATE POLICY "tenders_admin_delete"
  ON tenders FOR DELETE
  USING (is_admin());

-- ==============================================================
-- TENDER RESPONSES
-- ==============================================================

-- Seller: read own responses
CREATE POLICY "tender_responses_seller_read_own"
  ON tender_responses FOR SELECT
  USING (seller_id = auth.uid());

-- Tender poster: read responses to their tenders
CREATE POLICY "tender_responses_poster_read"
  ON tender_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tenders
      WHERE tenders.id = tender_responses.tender_id
        AND tenders.poster_id = auth.uid()
    )
  );

-- Admin: read all responses
CREATE POLICY "tender_responses_admin_read_all"
  ON tender_responses FOR SELECT
  USING (is_admin());

-- Sellers: submit a response
CREATE POLICY "tender_responses_seller_insert"
  ON tender_responses FOR INSERT
  WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM users_profile
      WHERE id = auth.uid()
        AND user_type IN ('seller', 'admin')
    )
  );

-- Admin: update any response
CREATE POLICY "tender_responses_admin_update"
  ON tender_responses FOR UPDATE
  USING (is_admin());

-- ==============================================================
-- USERS_PROFILE
-- ==============================================================

-- User: read own profile
CREATE POLICY "users_profile_read_own"
  ON users_profile FOR SELECT
  USING (id = auth.uid());

-- Admin: read all profiles
CREATE POLICY "users_profile_admin_read_all"
  ON users_profile FOR SELECT
  USING (is_admin());

-- User: create own profile (also done automatically by trigger)
CREATE POLICY "users_profile_insert_own"
  ON users_profile FOR INSERT
  WITH CHECK (id = auth.uid());

-- User: update own profile
CREATE POLICY "users_profile_update_own"
  ON users_profile FOR UPDATE
  USING (id = auth.uid());

-- Admin: update any profile (e.g. verify, suspend)
CREATE POLICY "users_profile_admin_update"
  ON users_profile FOR UPDATE
  USING (is_admin());

-- Admin: delete profiles
CREATE POLICY "users_profile_admin_delete"
  ON users_profile FOR DELETE
  USING (is_admin());

-- ==============================================================
-- DEAL ROOMS
-- ==============================================================

-- Participants (buyer or seller): read own deal rooms
CREATE POLICY "deal_rooms_participants_read"
  ON deal_rooms FOR SELECT
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());

-- Admin: read all deal rooms
CREATE POLICY "deal_rooms_admin_read_all"
  ON deal_rooms FOR SELECT
  USING (is_admin());

-- Admin: create deal rooms (admins facilitate deals)
CREATE POLICY "deal_rooms_admin_insert"
  ON deal_rooms FOR INSERT
  WITH CHECK (is_admin());

-- Participants or admin: update deal room status
CREATE POLICY "deal_rooms_participants_update"
  ON deal_rooms FOR UPDATE
  USING (buyer_id = auth.uid() OR seller_id = auth.uid() OR is_admin());

-- ==============================================================
-- DEAL ROOM MESSAGES
-- ==============================================================

-- Participants: read messages in their deal room
CREATE POLICY "deal_room_messages_participants_read"
  ON deal_room_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM deal_rooms
      WHERE deal_rooms.id = deal_room_messages.deal_room_id
        AND (deal_rooms.buyer_id = auth.uid() OR deal_rooms.seller_id = auth.uid())
    )
    OR is_admin()
  );

-- Participants: send messages in their deal room
CREATE POLICY "deal_room_messages_participants_insert"
  ON deal_room_messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM deal_rooms
      WHERE deal_rooms.id = deal_room_messages.deal_room_id
        AND (deal_rooms.buyer_id = auth.uid() OR deal_rooms.seller_id = auth.uid())
    )
  );

-- ==============================================================
-- DEAL ROOM DOCUMENTS
-- ==============================================================

-- Participants: read documents in their deal room
CREATE POLICY "deal_room_documents_participants_read"
  ON deal_room_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM deal_rooms
      WHERE deal_rooms.id = deal_room_documents.deal_room_id
        AND (deal_rooms.buyer_id = auth.uid() OR deal_rooms.seller_id = auth.uid())
    )
    OR is_admin()
  );

-- Participants: upload documents to their deal room
CREATE POLICY "deal_room_documents_participants_insert"
  ON deal_room_documents FOR INSERT
  WITH CHECK (
    auth.uid() = uploader_id
    AND EXISTS (
      SELECT 1 FROM deal_rooms
      WHERE deal_rooms.id = deal_room_documents.deal_room_id
        AND (deal_rooms.buyer_id = auth.uid() OR deal_rooms.seller_id = auth.uid())
    )
  );

-- Admin: full access to documents
CREATE POLICY "deal_room_documents_admin_all"
  ON deal_room_documents FOR ALL
  USING (is_admin());

-- ==============================================================
-- COMMODITY ALERTS
-- ==============================================================

-- Buyer: read own alerts
CREATE POLICY "commodity_alerts_buyer_read"
  ON commodity_alerts FOR SELECT
  USING (buyer_id = auth.uid());

-- Buyer: create alerts
CREATE POLICY "commodity_alerts_buyer_insert"
  ON commodity_alerts FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

-- Buyer: update own alerts (toggle active)
CREATE POLICY "commodity_alerts_buyer_update"
  ON commodity_alerts FOR UPDATE
  USING (buyer_id = auth.uid());

-- Buyer: delete own alerts
CREATE POLICY "commodity_alerts_buyer_delete"
  ON commodity_alerts FOR DELETE
  USING (buyer_id = auth.uid());

-- Admin: full access
CREATE POLICY "commodity_alerts_admin_all"
  ON commodity_alerts FOR ALL
  USING (is_admin());

-- ==============================================================
-- REPORTS
-- ==============================================================

-- Public: read free reports
CREATE POLICY "reports_public_read_free"
  ON reports FOR SELECT
  USING (is_premium = FALSE);

-- Premium subscribers: read premium reports
CREATE POLICY "reports_premium_read"
  ON reports FOR SELECT
  USING (
    is_premium = TRUE
    AND (
      is_admin()
      OR EXISTS (
        SELECT 1 FROM users_profile
        WHERE id = auth.uid()
          AND subscription_tier IN ('premium', 'private_network')
          AND subscription_status = 'active'
      )
    )
  );

-- Admin: full access to reports
CREATE POLICY "reports_admin_all"
  ON reports FOR ALL
  USING (is_admin());

-- ==============================================================
-- INSIGHT VIDEOS
-- ==============================================================

-- Public: read active videos
CREATE POLICY "insight_videos_public_read_active"
  ON insight_videos FOR SELECT
  USING (active = TRUE);

-- Admin: full CRUD
CREATE POLICY "insight_videos_admin_all"
  ON insight_videos FOR ALL
  USING (is_admin());


