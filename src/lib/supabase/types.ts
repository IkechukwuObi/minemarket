// ============================================================
// OreDesk — Database TypeScript Types
// Generated from: supabase/migrations/001_enums.sql + 002_tables.sql
// Keep in sync with the Supabase schema manually or via `supabase gen types`
// ============================================================

// ============================================================
// Enums
// ============================================================

export type MineTypeEnum = 'open_cast' | 'underground' | 'alluvial' | 'artisanal' | 'other'

export type NearestPortEnum =
  | 'Richards Bay'
  | 'Durban'
  | 'Cape Town'
  | 'Port Elizabeth'
  | 'Saldanha Bay'
  | 'East London'

export type EiaStatusEnum = 'EIA Approved' | 'EIA Pending' | 'Not Required' | 'Unknown'

export type VerificationTierEnum = 'registered' | 'verified' | 'fully_verified'

export type ListingTierEnum = 'free' | 'featured' | 'premium'

export type MineStatusEnum = 'pending' | 'approved' | 'rejected'

export type BuyerTypeEnum =
  | 'smelter'
  | 'refinery'
  | 'trading_house'
  | 'manufacturer'
  | 'government'
  | 'investment_fund'
  | 'other'

export type DealDeskStatusEnum =
  | 'pending'
  | 'operator_called'
  | 'buyer_updated'
  | 'intro_scheduled'
  | 'connected'
  | 'not_interested'
  | 'no_response'

export type EnquiryStatusEnum = 'unread' | 'read' | 'responded'

export type TenderStatusEnum = 'pending' | 'open' | 'closing_soon' | 'closed'

export type FrequencyEnum = 'once-off' | 'monthly' | 'quarterly' | 'ongoing'

export type DestinationTypeEnum = 'domestic' | 'export' | 'both'

export type PosterTypeEnum = 'private_company' | 'soe' | 'government' | 'cooperative'

export type ContactPreferenceEnum = 'platform_only' | 'use_tender_doc'

export type TenderResponseStatusEnum = 'submitted' | 'reviewed' | 'shortlisted' | 'declined'

export type UserTypeEnum = 'buyer' | 'seller' | 'admin' | 'broker'

export type SubscriptionTierEnum = 'free' | 'featured' | 'premium' | 'private_network'

export type SubscriptionStatusEnum = 'active' | 'inactive' | 'cancelled'

export type DealRoomStatusEnum =
  | 'active'
  | 'nda_signed'
  | 'spec_agreed'
  | 'price_agreed'
  | 'closed'
  | 'expired'

export type ReportTypeEnum = 'weekly' | 'monthly' | 'quarterly'

// ============================================================
// Table Row Types
// ============================================================

export type UsersProfile = {
  id: string
  email: string | null
  name: string | null
  company_name: string | null
  company_registration: string | null
  user_type: UserTypeEnum
  verification_tier: VerificationTierEnum
  subscription_tier: SubscriptionTierEnum
  subscription_status: SubscriptionStatusEnum | null
  stripe_customer_id: string | null
  payfast_subscription_id: string | null
  preferred_commodities: string[]
  country: string | null
  created_at: string
}

export type Mine = {
  id: string
  owner_id: string | null

  // Basic Info
  name: string
  operator_name: string
  mineral_types: string[]
  province: string | null
  mine_type: MineTypeEnum | null
  description: string | null

  // Production
  monthly_production_tonnes: number | null
  production_unit: string | null
  ore_grade: string | null

  // Pricing
  indicative_price_range_zar: string | null
  indicative_price_range_usd: string | null

  // Compliance
  dmpr_number: string | null
  dmpr_verified: boolean
  eia_status: EiaStatusEnum | null
  water_use_licence: boolean | null
  iso_certifications: string[]
  bee_level: string | null
  conflict_free_declaration: boolean | null
  community_development_programme: boolean | null

  // Logistics
  nearest_port: NearestPortEnum | null
  distance_to_port_km: number | null
  transport_mode: string[]

  // Export
  has_international_export: boolean
  annual_export_volume_tonnes: number | null
  preferred_shipping_terms: string[]
  invoice_currency: string[]
  international_enquiries_welcome: boolean

  // Contact
  english_speaking_contact: boolean | null
  other_languages: string[]
  preferred_contact_method: string | null
  best_contact_hours_sast: string | null

  // Media
  mine_photos: string[]

  // Listing
  verification_tier: VerificationTierEnum
  listing_tier: ListingTierEnum
  featured: boolean
  status: MineStatusEnum

  // Metrics
  total_enquiries_received: number
  total_enquiries_responded: number

  created_at: string
  updated_at: string
}

export type Enquiry = {
  id: string
  mine_id: string
  buyer_id: string | null

  buyer_name: string
  buyer_email: string
  buyer_phone: string | null
  buyer_company: string | null
  buyer_company_registration: string | null
  buyer_country: string
  buyer_type: BuyerTypeEnum | null

  message: string | null
  monthly_volume_needed: number | null
  mineral_interest: string | null
  preferred_shipping_terms: string[]
  preferred_currency: string | null
  required_certifications: string[]
  preferred_contract_length: string | null

  deal_desk_status: DealDeskStatusEnum
  status: EnquiryStatusEnum
  admin_notes: string | null

  enquired_at: string
  created_at: string
}

export type Tender = {
  id: string
  poster_id: string | null
  reference_number: string

  title: string
  commodity_type: string | null
  quantity: number | null
  quantity_unit: string | null
  frequency: FrequencyEnum | null
  delivery_terms: string | null
  destination_type: DestinationTypeEnum | null
  destination_country: string | null
  closing_date: string | null
  poster_type: PosterTypeEnum | null
  pdf_url: string | null
  contact_preference: ContactPreferenceEnum | null

  status: TenderStatusEnum
  responses_count: number

  created_at: string
}

export type TenderResponse = {
  id: string
  tender_id: string
  seller_id: string | null

  commodity_grade: string | null
  quantity_available: number | null
  available_from: string | null
  price_indication: string | null
  price_currency: string | null
  delivery_terms: string | null
  mine_province: string | null
  certifications_available: string[]
  additional_notes: string | null

  status: TenderResponseStatusEnum
  created_at: string
}

export type DealRoom = {
  id: string
  enquiry_id: string | null
  buyer_id: string | null
  seller_id: string | null

  status: DealRoomStatusEnum
  expires_at: string
  last_activity_at: string
  created_at: string
}

export type DealRoomMessage = {
  id: string
  deal_room_id: string
  sender_id: string | null
  message_text: string
  created_at: string
}

export type DealRoomDocument = {
  id: string
  deal_room_id: string
  uploader_id: string | null
  file_name: string | null
  file_url: string | null
  file_type: string | null
  uploaded_at: string
}

export type CommodityAlert = {
  id: string
  buyer_id: string
  commodity_type: string | null
  province_filter: string | null
  min_quantity_tonnes: number | null
  active: boolean
  created_at: string
}

export type Report = {
  id: string
  report_type: ReportTypeEnum | null
  period_label: string | null
  pdf_url: string | null
  published_at: string | null
  is_premium: boolean
}

export type InsightVideo = {
  id: string
  title: string
  youtube_video_id: string | null
  category: string | null
  description: string | null
  featured: boolean
  published_date: string | null
  active: boolean
}

// ============================================================
// Supabase Database type map (for createClient<Database>)
// ============================================================

// ============================================================
// Outreach engine (migration 005)
// ============================================================

export type OutreachSegmentEnum = 'operator' | 'buyer' | 'investor'
export type OutreachConsentEnum = 'none' | 'opted_in' | 'opted_out'
export type OutreachChannelEnum = 'email' | 'phone' | 'whatsapp' | 'sms'
export type OutreachProspectStatusEnum =
  | 'new' | 'in_sequence' | 'replied' | 'meeting' | 'converted' | 'unqualified' | 'suppressed'
export type OutreachCampaignStatusEnum = 'draft' | 'active' | 'paused' | 'done'
export type OutreachMessageStatusEnum =
  | 'queued' | 'sent' | 'failed' | 'bounced' | 'opened' | 'replied'

export type OutreachProspect = {
  id: string
  mine_id: string | null
  segment: OutreachSegmentEnum
  company_name: string
  contact_name: string | null
  role_title: string | null
  email: string | null
  phone: string | null
  whatsapp: string | null
  province: string | null
  commodities: string[]
  tier: number
  source: string | null
  source_url: string | null
  lawful_basis: string | null
  consent_status: OutreachConsentEnum
  status: OutreachProspectStatusEnum
  notes: string | null
  created_at: string
  updated_at: string
}

export type OutreachCampaign = {
  id: string
  name: string
  segment: OutreachSegmentEnum
  sequence_key: string
  channel: OutreachChannelEnum
  status: OutreachCampaignStatusEnum
  created_at: string
}

export type OutreachMessage = {
  id: string
  prospect_id: string
  campaign_id: string | null
  step_order: number
  channel: OutreachChannelEnum
  subject: string | null
  body: string | null
  status: OutreachMessageStatusEnum
  provider_id: string | null
  error: string | null
  sent_at: string | null
  created_at: string
}

export type OutreachSuppression = {
  id: string
  email: string | null
  phone: string | null
  reason: string
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      users_profile: {
        Row: UsersProfile
        Insert: Partial<UsersProfile> & { id: string }
        Update: Partial<UsersProfile>
        Relationships: []
      }
      mines: {
        Row: Mine
        Insert: Omit<Mine, 'id' | 'created_at' | 'updated_at' | 'total_enquiries_received' | 'total_enquiries_responded'>
          & { id?: string }
        Update: Partial<Omit<Mine, 'id' | 'created_at'>>
        Relationships: []
      }
      enquiries: {
        Row: Enquiry
        Insert: Omit<Enquiry, 'id' | 'created_at' | 'enquired_at'> & { id?: string }
        Update: Partial<Omit<Enquiry, 'id' | 'created_at'>>
        Relationships: []
      }
      tenders: {
        Row: Tender
        Insert: Omit<Tender, 'id' | 'created_at' | 'reference_number' | 'responses_count'> & { id?: string }
        Update: Partial<Omit<Tender, 'id' | 'created_at'>>
        Relationships: []
      }
      tender_responses: {
        Row: TenderResponse
        Insert: Omit<TenderResponse, 'id' | 'created_at'> & { id?: string }
        Update: Partial<Omit<TenderResponse, 'id' | 'created_at'>>
        Relationships: []
      }
      deal_rooms: {
        Row: DealRoom
        Insert: Omit<DealRoom, 'id' | 'created_at'> & { id?: string }
        Update: Partial<Omit<DealRoom, 'id' | 'created_at'>>
        Relationships: []
      }
      deal_room_messages: {
        Row: DealRoomMessage
        Insert: Omit<DealRoomMessage, 'id' | 'created_at'> & { id?: string }
        Update: Partial<Omit<DealRoomMessage, 'id' | 'created_at'>>
        Relationships: []
      }
      deal_room_documents: {
        Row: DealRoomDocument
        Insert: Omit<DealRoomDocument, 'id' | 'uploaded_at'> & { id?: string }
        Update: Partial<Omit<DealRoomDocument, 'id' | 'uploaded_at'>>
        Relationships: []
      }
      commodity_alerts: {
        Row: CommodityAlert
        Insert: Omit<CommodityAlert, 'id' | 'created_at'> & { id?: string }
        Update: Partial<Omit<CommodityAlert, 'id' | 'created_at'>>
        Relationships: []
      }
      reports: {
        Row: Report
        Insert: Omit<Report, 'id'> & { id?: string }
        Update: Partial<Omit<Report, 'id'>>
        Relationships: []
      }
      insight_videos: {
        Row: InsightVideo
        Insert: Omit<InsightVideo, 'id'> & { id?: string }
        Update: Partial<Omit<InsightVideo, 'id'>>
        Relationships: []
      }
      outreach_prospects: {
        Row: OutreachProspect
        Insert: Partial<OutreachProspect> & { company_name: string }
        Update: Partial<OutreachProspect>
        Relationships: []
      }
      outreach_campaigns: {
        Row: OutreachCampaign
        Insert: Partial<OutreachCampaign> & { name: string; sequence_key: string }
        Update: Partial<OutreachCampaign>
        Relationships: []
      }
      outreach_messages: {
        Row: OutreachMessage
        Insert: Partial<OutreachMessage> & { prospect_id: string }
        Update: Partial<OutreachMessage>
        Relationships: []
      }
      outreach_suppression: {
        Row: OutreachSuppression
        Insert: Partial<OutreachSuppression>
        Update: Partial<OutreachSuppression>
        Relationships: []
      }
    }
    Enums: {
      mine_type_enum: MineTypeEnum
      nearest_port_enum: NearestPortEnum
      eia_status_enum: EiaStatusEnum
      verification_tier_enum: VerificationTierEnum
      listing_tier_enum: ListingTierEnum
      mine_status_enum: MineStatusEnum
      buyer_type_enum: BuyerTypeEnum
      deal_desk_status_enum: DealDeskStatusEnum
      enquiry_status_enum: EnquiryStatusEnum
      tender_status_enum: TenderStatusEnum
      frequency_enum: FrequencyEnum
      destination_type_enum: DestinationTypeEnum
      poster_type_enum: PosterTypeEnum
      contact_preference_enum: ContactPreferenceEnum
      tender_response_status_enum: TenderResponseStatusEnum
      user_type_enum: UserTypeEnum
      subscription_tier_enum: SubscriptionTierEnum
      subscription_status_enum: SubscriptionStatusEnum
      deal_room_status_enum: DealRoomStatusEnum
      report_type_enum: ReportTypeEnum
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
