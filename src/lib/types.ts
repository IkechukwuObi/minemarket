// ============================================================
// OreDesk — Domain Types (app-facing)
//
// Source of truth for DB rows is `src/lib/supabase/types.ts` (the generated
// `Database` type). This module re-exports the domain interfaces under the
// names used across the brief and adds a couple of types that aren't 1:1 DB
// rows (UserProfile alias, MarketIntelligence).
// ============================================================

export type {
  // Row interfaces
  Mine,
  Enquiry,
  Tender,
  TenderResponse,
  UsersProfile,
  UsersProfile as UserProfile,
  DealRoom,
  DealRoomMessage,
  DealRoomDocument,
  CommodityAlert,
  Report,
  InsightVideo,
  // The full Supabase Database map
  Database,
  // Enums (handy when typing component props)
  MineTypeEnum,
  NearestPortEnum,
  EiaStatusEnum,
  VerificationTierEnum,
  ListingTierEnum,
  MineStatusEnum,
  BuyerTypeEnum,
  DealDeskStatusEnum,
  EnquiryStatusEnum,
  TenderStatusEnum,
  FrequencyEnum,
  DestinationTypeEnum,
  PosterTypeEnum,
  ContactPreferenceEnum,
  TenderResponseStatusEnum,
  UserTypeEnum,
  SubscriptionTierEnum,
  SubscriptionStatusEnum,
  DealRoomStatusEnum,
  ReportTypeEnum,
} from './supabase/types'

import type { ReportTypeEnum } from './supabase/types'

/**
 * Market intelligence data point shown on the Market Pulse page.
 * Not a 1:1 DB row — assembled from pricing feeds / weekly reports.
 */
export interface MarketIntelligence {
  id: string
  commodity: string
  /** Indicative spot/benchmark price in ZAR for the given unit. */
  price_zar: number | null
  /** Indicative spot/benchmark price in USD for the given unit. */
  price_usd: number | null
  /** Unit the price is quoted in, e.g. "per tonne", "per kg". */
  unit: string | null
  /** Percentage change versus the previous period (e.g. -2.4 for -2.4%). */
  change_pct: number | null
  /** Direction of the latest move. */
  trend: 'up' | 'down' | 'flat'
  /** Label for the period this snapshot covers, e.g. "Week of 26 May 2026". */
  period_label: string | null
  /** Cadence of the underlying report. */
  report_type: ReportTypeEnum | null
  /** Free-text source / methodology note. */
  source: string | null
  /** Optional commentary for the dashboard card. */
  commentary: string | null
  updated_at: string
}
