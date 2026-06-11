import type { PublishOutcome } from "./types"

/**
 * Publish a text post to LinkedIn via the Posts API (versioned REST).
 * Activates only when LINKEDIN_ACCESS_TOKEN and LINKEDIN_ORG_URN are both set.
 * Until then it returns a "skipped" outcome so the pipeline degrades gracefully.
 *
 * LINKEDIN_ORG_URN should be the full author URN, e.g.
 *   urn:li:organization:12345678   (company page)  or
 *   urn:li:person:abcd1234         (member)
 */
export async function publishToLinkedIn(body: string): Promise<PublishOutcome> {
  const token = process.env.LINKEDIN_ACCESS_TOKEN
  const author = process.env.LINKEDIN_ORG_URN

  if (!token || !author) {
    return { platform: "linkedin", ok: false, skipped: true, error: "LinkedIn not connected" }
  }

  try {
    const res = await fetch("https://api.linkedin.com/rest/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "LinkedIn-Version": "202401",
        "X-Restli-Protocol-Version": "2.0.0",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        author,
        commentary: body,
        visibility: "PUBLIC",
        distribution: {
          feedDistribution: "MAIN_FEED",
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },
        lifecycleState: "PUBLISHED",
        isReshareDisabledByAuthor: false,
      }),
    })

    // LinkedIn returns the created post id in the x-restli-id (a.k.a. x-linkedin-id) header.
    const id =
      res.headers.get("x-restli-id") ??
      res.headers.get("x-linkedin-id") ??
      undefined

    if (!res.ok) {
      let detail = `HTTP ${res.status}`
      try {
        const data = (await res.json()) as { message?: string }
        if (data?.message) detail = data.message
      } catch {
        try {
          const text = await res.text()
          if (text) detail = text.slice(0, 300)
        } catch {
          // ignore — keep the HTTP status detail
        }
      }
      return { platform: "linkedin", ok: false, error: detail }
    }

    // Some responses also carry the id in the JSON body.
    let bodyId: string | undefined
    try {
      const data = (await res.json()) as { id?: string }
      bodyId = data?.id
    } catch {
      // no JSON body — header id is fine
    }

    return { platform: "linkedin", ok: true, id: id ?? bodyId }
  } catch (e) {
    return {
      platform: "linkedin",
      ok: false,
      error: e instanceof Error ? e.message : "LinkedIn request failed",
    }
  }
}
