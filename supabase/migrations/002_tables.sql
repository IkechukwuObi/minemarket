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
