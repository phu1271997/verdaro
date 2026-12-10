import { ImageResponse } from "next/og";
import { siteTagline, taglineLead, taglineNetwork } from "@/lib/site";

export const alt = `Verdaro — ${siteTagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "64px 76px", backgroundColor: "#1E3229", color: "#EDEBE4" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", border: "1px solid #8EA89A", padding: "48px 56px" }}>
          <div style={{ fontSize: 36, letterSpacing: 2 }}>Verdaro</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 42, fontSize: 62, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>
            <div>{taglineLead}</div>
            <div style={{ color: "#B6D5BF" }}>{`${taglineNetwork}.`}</div>
          </div>
          <div style={{ marginTop: 32, fontSize: 27, color: "#CFDED4" }}>Farm evidence and approved USDC payouts</div>
        </div>
      </div>
    ),
    size,
  );
}
