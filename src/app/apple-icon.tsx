import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121216",
          borderRadius: 42,
          border: "4px solid rgba(255,255,255,0.16)",
          position: "relative",
        }}
      >
        <span
          style={{
            color: "#F5F5F7",
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            fontFamily: "sans-serif",
          }}
        >
          OJ
        </span>
        <div
          style={{
            position: "absolute",
            right: 28,
            bottom: 34,
            width: 18,
            height: 18,
            borderRadius: 999,
            background: "#E5364B",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
