import { ImageResponse } from "next/og";

/** Renders the app icon: the owner's initials on the accent colour. */
export function renderIcon({
  size,
  initials,
  maskable = false,
}: {
  size: number;
  initials: string;
  maskable?: boolean;
}) {
  // Maskable icons must keep content inside the central 80% "safe zone",
  // so they are full-bleed squares with a smaller monogram.
  const radius = maskable ? 0 : Math.round(size * 0.22);
  const fontSize = Math.round(size * (maskable ? 0.32 : 0.42));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #2F4BFF 0%, #1F35C9 100%)",
          borderRadius: radius,
          color: "#FFFFFF",
          fontSize,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          fontFamily: "sans-serif",
        }}
      >
        {initials}
      </div>
    ),
    { width: size, height: size }
  );
}

export function initialsFrom(name: string | undefined | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "P";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}
