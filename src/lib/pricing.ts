// Shared subscription/pricing tiers used by the public /pricing page and the
// operator /dashboard/subscription page. SA operators pay ZAR via PayFast;
// international buyers pay USD via Stripe.

export type PricingTier = {
  id: "free" | "featured" | "premium" | "private_network"
  name: string
  price: string
  cadence: string
  tagline: string
  features: string[]
  highlight?: boolean
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "free",
    name: "Free",
    price: "R0",
    cadence: "/mo",
    tagline: "Get listed and discoverable.",
    features: ["Verified listing", "Appears in buyer search", "Receive enquiries"],
  },
  {
    id: "featured",
    name: "Featured",
    price: "R1 500",
    cadence: "/mo",
    tagline: "Stand out and get more leads.",
    features: ["Everything in Free", "Featured badge", "Top of search results", "Homepage rotation"],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "R3 500",
    cadence: "/mo",
    tagline: "Maximise visibility and conversion.",
    features: ["Everything in Featured", "Listing analytics", "Priority Deal Desk follow-up", "International promotion"],
  },
  {
    id: "private_network",
    name: "Private Network",
    price: "Contact us",
    cadence: "",
    tagline: "Bespoke offtake matchmaking.",
    features: ["Bespoke offtake matching", "Dedicated account manager", "Custom contracts"],
  },
]
