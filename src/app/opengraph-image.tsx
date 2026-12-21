import { ImageResponse } from "next/og";

export const alt =
  "The Flabbergast Creations — Photography Studio by Vishal Saini, Jaipur";
export const size = { width: 1200, height: 630 };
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
          backgroundColor: "#f7f5f1",
          color: "#100f17",
          padding: "72px 84px",
          border: "16px solid #efece6",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 18,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#c1994f",
          }}
        >
          Photography Studio &middot; Jaipur, Rajasthan
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              lineHeight: 1.05,
              fontFamily: "Georgia, serif",
              color: "#100f17",
            }}
          >
            The Flabbergast Creations
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#7d7d84",
              fontFamily: "Georgia, serif",
            }}
          >
            We craft emotional photo projects &mdash; Vishal Saini
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #dfddd7",
            paddingTop: 24,
            fontSize: 18,
            color: "#7d7d84",
          }}
        >
          <span>Wedding &middot; Pre Wedding &middot; Fashion &middot; Architecture &middot; Products</span>
          <span style={{ color: "#100f17" }}>theflabbergastcreations.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
