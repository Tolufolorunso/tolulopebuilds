import { ImageResponse } from "next/og";
import { BRAND_COLORS } from "@/theme/brand";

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
          background: BRAND_COLORS.paper,
          borderRadius: 38,
          border: `4px solid ${BRAND_COLORS.border}`,
        }}
      >
        <svg
          width="116"
          height="116"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 9.5L26.5 6C28.4 5.66 30.1 7.12 30.1 9.05V12.8L10.6 16.3C8.7 16.64 7 15.18 7 13.25V9.5Z"
            fill={BRAND_COLORS.primary}
          />
          <path
            d="M30.1 9.05L34.6 12.9C35.7 13.84 35.7 15.55 34.58 16.47L26.5 23.1V13.45L30.1 9.05Z"
            fill={BRAND_COLORS.primaryLight}
          />
          <path
            d="M17.5 14.95L26.5 13.3V31.5C26.5 33.4 24.7 34.76 22.9 34.25L18.9 33.1C18.07 32.86 17.5 32.1 17.5 31.24V14.95Z"
            fill={BRAND_COLORS.primary}
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
