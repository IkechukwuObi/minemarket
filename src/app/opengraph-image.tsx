import { ImageResponse } from "next/og"

export const alt = "OreDesk — South Africa's verified B2B mining marketplace"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          backgroundColor: "#1A2E4A",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <svg width="84" height="72" viewBox="0 0 28 24" fill="none">
            <path d="M2 22 L9 8 L13 15 L18 4 L26 22 Z" fill="#C49A1A" />
            <path d="M18 4 L26 22 H20 L16 11 Z" fill="#E5B420" />
          </svg>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800 }}>
            <span style={{ color: "#FFFFFF" }}>Ore</span>
            <span style={{ color: "#C49A1A" }}>Desk</span>
          </div>
        </div>
        <div style={{ height: 6, width: 260, backgroundColor: "#C49A1A", marginTop: 28 }} />
        <div style={{ display: "flex", color: "rgba(255,255,255,0.85)", fontSize: 40, marginTop: 36, maxWidth: 900 }}>
          South Africa&apos;s verified B2B mining marketplace
        </div>
        <div style={{ display: "flex", color: "rgba(255,255,255,0.6)", fontSize: 26, marginTop: 14 }}>
          Connecting verified producers with serious buyers
        </div>
      </div>
    ),
    { ...size }
  )
}
