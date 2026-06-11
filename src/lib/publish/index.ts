import type { ContentPost, Platform, PublishOutcome } from "./types"
import { publishToLinkedIn } from "./linkedin"

/** facebook adapter — stub until a Graph API token is wired in. */
async function publishToFacebook(_body: string): Promise<PublishOutcome> {
  return { platform: "facebook", ok: false, skipped: true, error: "facebook not configured" }
}

/** x (Twitter) adapter — stub until API credentials are wired in. */
async function publishToX(_body: string): Promise<PublishOutcome> {
  return { platform: "x", ok: false, skipped: true, error: "x not configured" }
}

/** Compose the post body that goes to the platform (body + trailing hashtags). */
function composeBody(post: Pick<ContentPost, "body" | "hashtags">): string {
  const tags = (post.hashtags ?? []).map((t) => (t.startsWith("#") ? t : `#${t}`))
  if (tags.length === 0) return post.body
  return `${post.body}\n\n${tags.join(" ")}`
}

const ADAPTERS: Record<Platform, (body: string) => Promise<PublishOutcome>> = {
  linkedin: publishToLinkedIn,
  facebook: publishToFacebook,
  x: publishToX,
}

/**
 * Dispatch a post to each of its target platforms. Returns one outcome per
 * platform. Unknown platforms are reported as skipped rather than throwing.
 */
export async function publishPost(
  post: Pick<ContentPost, "body" | "hashtags" | "platforms">
): Promise<PublishOutcome[]> {
  const body = composeBody(post)
  const platforms = post.platforms?.length ? post.platforms : (["linkedin"] as Platform[])

  return Promise.all(
    platforms.map(async (platform) => {
      const adapter = ADAPTERS[platform]
      if (!adapter) {
        return { platform, ok: false, skipped: true, error: `${platform} not configured` }
      }
      return adapter(body)
    })
  )
}
