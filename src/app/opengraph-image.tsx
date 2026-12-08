import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 18% 20%, rgba(229,54,75,0.18), transparent 45%), radial-gradient(circle at 85% 75%, rgba(56,189,248,0.16), transparent 45%), #0A0A0C",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 20,
              background: "#17171C",
              border: "2px solid rgba(255,255,255,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 700 }}>OJ</span>
            <div
              style={{
                position: "absolute",
                right: 11,
                bottom: 13,
                width: 9,
                height: 9,
                borderRadius: 999,
                background: "#FF5A6E",
              }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, fontWeight: 600 }}>Om Jadhav</span>
            <span style={{ fontSize: 20, color: "#A1A1AA" }}>
              Full Stack · AI
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span
            style={{
              fontSize: 58,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
            }}
          >
            Om Ashok Jadhav
          </span>
          <span style={{ fontSize: 28, color: "#A1A1AA", maxWidth: 860 }}>
            Software Developer | Full Stack | AI — Maharashtra, India
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
