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
