import { ImageResponse } from "next/og";
import { BRAND_COLORS } from "@/theme/brand";

export const alt = "Tolulopebuilds | Building Digital Solutions That Move Businesses Forward";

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
          padding: "64px 72px",
          background: BRAND_COLORS.paper,
          color: BRAND_COLORS.ink,
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 520,
            height: 520,
            borderRadius: "9999px",
            background: BRAND_COLORS.primarySoft,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg
            width="52"
            height="52"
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
          <span
            style={{
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: BRAND_COLORS.ink,
            }}
          >
            Tolulopebuilds
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 920,
          }}
        >
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: BRAND_COLORS.ink,
            }}
          >
            Building Digital Solutions That Move Businesses Forward.
          </div>
          <div
            style={{
              fontSize: 26,
              lineHeight: 1.45,
              color: BRAND_COLORS.inkSoft,
            }}
          >
            Websites, business automation, practical AI solutions, and custom web
            and mobile applications.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {[
            "Business Websites",
            "Workflow Automation",
            "AI Solutions",
            "Web & Mobile Apps",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                padding: "10px 20px",
                borderRadius: 9999,
                background: BRAND_COLORS.surface,
                border: `1.5px solid ${BRAND_COLORS.border}`,
                fontSize: 20,
                fontWeight: 600,
                color: BRAND_COLORS.primary,
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
