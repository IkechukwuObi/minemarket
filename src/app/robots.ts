import type { MetadataRoute } from "next"

function base() {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://mine-market-two.vercel.app").trim().replace(/\/$/, "")
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/analytics", "/dashboard", "/deal-room", "/auth/"],
      },
    ],
    sitemap: `${base()}/sitemap.xml`,
  }
}
