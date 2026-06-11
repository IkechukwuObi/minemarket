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
