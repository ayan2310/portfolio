import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** iOS home-screen icon: same cursor tile as icon.svg (iOS adds its own rounded mask). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#3146d4" }}>
        <svg width="112" height="112" viewBox="0 0 32 32">
          <path
            d="M9 6.5 V23.5 L13.4 19.4 L16.5 25.6 L19.3 24.2 L16.3 18.1 H22.4 Z"
            fill="#fff"
            stroke="#121a33"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size,
  );
}
