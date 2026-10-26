import { ImageResponse } from "next/og";

// Share image (WhatsApp, LinkedIn, X, Facebook previews) for a landing page: page title on Relux black + green.
// Each landing folder has a tiny opengraph-image.tsx that calls this with its own title, generated at build time.
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function renderOgImage(title: string, subtitle: string, eyebrow = "Relux Electric") {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #04150b 0%, #000000 55%, #062b16 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: "#00b14f" }} />
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase", color: "#00e676" }}>{eyebrow}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: title.length > 40 ? 64 : 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 }}>{title}</div>
          <div style={{ fontSize: 32, color: "rgba(255,255,255,0.75)", lineHeight: 1.35 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>
            Relux<span style={{ color: "#00b14f" }}>Electric</span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.6)" }}>reluxelectric.com</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "#00b14f" }} />
      </div>
    ),
    ogSize
  );
}
