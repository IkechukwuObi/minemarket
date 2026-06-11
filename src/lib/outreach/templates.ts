// ============================================================
// Outreach sequence templates. Goal of every sequence: secure a short IN-PERSON
// demo / presentation in Johannesburg (we don't send links or over-promise,
// the platform is shown live in the meeting). Copy is commodity-agnostic via
// {{commodity}} and personalized via {{company_name}} / {{contact_name}}.
// Style rules: no em dashes, no tildes, plain language. Signature + opt-out are
// appended by lib/outreach/render.ts.
// Tokens: {{contact_name}} {{company_name}} {{commodity}} {{sender_name}}
//         {{sender_title}} {{sender_phone}} {{sender_email}}
// ============================================================

export type OutreachChannel = "email" | "phone" | "whatsapp" | "sms"

export type SequenceStep = {
  order: number
  /** days after enrolment this step fires */
  dayOffset: number
  channel: OutreachChannel
  subject?: string
  body: string
}

export type OutreachSequence = {
  key: string
  name: string
  segment: "operator" | "buyer" | "investor"
  steps: SequenceStep[]
}

// ------------------------------------------------------------
// A) OPERATOR / PRODUCER ONBOARDING (works for any mineral)
// ------------------------------------------------------------
export const OPERATOR_SEQUENCE: OutreachSequence = {
  key: "operator_onboarding_v1",
  name: "Operator Onboarding (5-touch)",
  segment: "operator",
  steps: [
    {
      order: 1,
      dayOffset: 0,
      channel: "email",
      subject: "A quick idea for getting {{company_name}} in front of more buyers",
      body: `Hi {{contact_name}},

My name is {{sender_name}} and I am building OreDesk, a verified marketplace that connects South African producers directly with serious local and international buyers.

I came across {{company_name}} and thought your {{commodity}} operation would be a strong fit. The idea is simple. A verified listing puts you in front of vetted buyers, with no broker in the middle and no commission on your tonnage.

We are based in Johannesburg. I would love to show you a short demo of how it works and set you up with three months of our Premium listing at no cost to start. Would you be open to a 20 minute meeting in the next week or two?

Either way, thank you for your time.`,
    },
    {
      order: 2,
      dayOffset: 3,
      channel: "email",
      subject: "Re: getting {{company_name}} in front of buyers",
      body: `Hi {{contact_name}},

Following up on my note. The reason I think OreDesk is worth twenty minutes of your time is that most {{commodity}} producers still rely on brokers or word of mouth to find buyers, and that costs both margin and time.

We verify every producer and every buyer, so the introductions are real and qualified. I can walk you through it in person and show you exactly how a buyer enquiry would reach you.

Could I show you a short demo this week? I am happy to come to your office.`,
    },
    {
      order: 3,
      dayOffset: 7,
      channel: "whatsapp",
      body: `Hi {{contact_name}}, this is {{sender_name}} from OreDesk. We help verified South African {{commodity}} producers reach serious buyers directly, with no broker and no commission. I would love to show you a quick demo in person here in Johannesburg. Is there a good time this week for a short meeting or call?`,
    },
    {
      order: 4,
      dayOffset: 12,
      channel: "email",
      subject: "One thought for {{company_name}}",
      body: `Hi {{contact_name}},

No hard sell here. We built OreDesk because South African producers deserve direct access to buyers without paying away five to eight percent to a broker on every deal.

If it helps, I can show you the platform and how it would list {{company_name}}, in a twenty minute demo. The first three months on Premium are free while we grow the network.

Worth a short meeting?`,
    },
    {
      order: 5,
      dayOffset: 18,
      channel: "email",
      subject: "Should I close the file on {{company_name}}?",
      body: `Hi {{contact_name}},

I have reached out a couple of times about showing you OreDesk and getting {{company_name}} listed for verified buyers. I do not want to crowd your inbox.

If the timing is not right, no problem at all and I will leave it there. If you would like the demo and the free three month listing, just reply and I will set up a meeting whenever suits you.

Thank you.`,
    },
  ],
}

// ------------------------------------------------------------
// B) BUYER / OFFTAKE / SMELTER ACQUISITION (any mineral)
// ------------------------------------------------------------
export const BUYER_SEQUENCE: OutreachSequence = {
  key: "buyer_acquisition_v1",
  name: "Buyer Acquisition (4-touch)",
  segment: "buyer",
  steps: [
    {
      order: 1,
      dayOffset: 0,
      channel: "email",
      subject: "Sourcing {{commodity}} from verified South African producers",
      body: `Hi {{contact_name}},

I am {{sender_name}} from OreDesk, a verified marketplace that connects buyers with South African mineral producers directly.

If {{company_name}} sources {{commodity}}, we can give you direct access to verified producers, with no broker margin between you and the mine. Every producer is vetted before they are listed.

We are based in Johannesburg. I would be glad to show you a short demo and a shortlist of verified {{commodity}} producers matched to your requirements. Would a 20 minute meeting suit you in the next week or two?`,
    },
    {
      order: 2,
      dayOffset: 4,
      channel: "email",
      subject: "Re: verified {{commodity}} supply",
      body: `Hi {{contact_name}},

Quick follow up. The value for a buyer is simple. Verified supply, direct contact with the producer, and no commission taken from your side.

I can show you how it works in person and bring a shortlist matched to your grade and volume. What are you targeting at the moment, and when would suit you for a short demo?`,
    },
    {
      order: 3,
      dayOffset: 9,
      channel: "email",
      subject: "How buyers use OreDesk",
      body: `Hi {{contact_name}},

Just closing the loop for now. If verified, direct {{commodity}} supply from South Africa would help {{company_name}} this year, I would welcome the chance to demo the platform and introduce you to vetted producers.

I am based in Johannesburg and happy to meet at your office or call. When would be a good time?`,
    },
    {
      order: 4,
      dayOffset: 14,
      channel: "email",
      subject: "Close the file?",
      body: `Hi {{contact_name}},

I will leave it here so I am not filling your inbox. If sourcing verified {{commodity}} is useful, reply and I will set up a short meeting and a producer shortlist. Otherwise, no problem at all.`,
    },
  ],
}

// ------------------------------------------------------------
// C) INVESTOR (secure an in-person presentation)
// ------------------------------------------------------------
export const INVESTOR_SEQUENCE: OutreachSequence = {
  key: "investor_v1",
  name: "Investor Outreach (4-touch)",
  segment: "investor",
  steps: [
    {
      order: 1,
      dayOffset: 0,
      channel: "email",
      subject: "Building the verified marketplace for South African minerals",
      body: `Hi {{contact_name}},

I am {{sender_name}}, founder of OreDesk. We are building a verified B2B marketplace that connects South African mineral producers with serious buyers, and handles the introduction through a managed deal desk.

South Africa holds a large share of the world's platinum, chrome and manganese, yet most of this trade still runs through brokers and offline relationships. We are digitising that, with verification and trust at the centre.

We are based in Johannesburg. I would value twenty minutes to show you the platform in person and walk you through where we are taking it. Would you be open to a meeting?`,
    },
    {
      order: 2,
      dayOffset: 4,
      channel: "email",
      subject: "Re: OreDesk",
      body: `Hi {{contact_name}},

A little more on why this matters. Producers lose margin to brokers, and buyers struggle to find verified supply. OreDesk sits in the middle as the trusted, verified layer, and the deal flow we build becomes a real asset over time.

I would love to demo it for you and share our thinking on the model and the market. Could we find a short meeting in the next week or two?`,
    },
    {
      order: 3,
      dayOffset: 9,
      channel: "email",
      subject: "A short presentation",
      body: `Hi {{contact_name}},

I know your time is valuable so I will keep this brief. If a verified marketplace for South African minerals is interesting to you, I would welcome the chance to present it in person and answer your questions directly.

I am based in Johannesburg and happy to meet wherever suits you. When would be a good time?`,
    },
    {
      order: 4,
      dayOffset: 14,
      channel: "email",
      subject: "Closing the loop",
      body: `Hi {{contact_name}},

I will stop here so I am not a nuisance. If digitising South Africa's mineral trade is worth a conversation, I would genuinely value twenty minutes to show you OreDesk in person. Either way, thank you for considering it.`,
    },
  ],
}

export const SEQUENCES: OutreachSequence[] = [
  OPERATOR_SEQUENCE,
  BUYER_SEQUENCE,
  INVESTOR_SEQUENCE,
]
