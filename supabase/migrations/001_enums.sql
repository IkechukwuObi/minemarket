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
