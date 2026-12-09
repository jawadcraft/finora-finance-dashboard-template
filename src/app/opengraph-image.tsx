import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Finora · Personal Finance Workspace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#14201A",
          color: "#FCFDF8",
          padding: "68px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "76px",
              height: "76px",
              borderRadius: "50%",
              background: "#D8F26B",
              color: "#14201A",
              fontSize: "50px",
              fontWeight: 700,
            }}
          >
            f
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              letterSpacing: "8px",
              textTransform: "uppercase",
              color: "#D8F26B",
              fontWeight: 600,
            }}
          >
            Finora
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "82px",
              lineHeight: 1.02,
              letterSpacing: "-4px",
              maxWidth: "940px",
              fontWeight: 600,
            }}
          >
            Your money, in focus.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "30px",
              lineHeight: 1.35,
              color: "#B8C6BC",
              maxWidth: "830px",
            }}
          >
            Accounts, budgets, investments, goals and bills in one calm local-first workspace.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "21px",
            color: "#D8F26B",
          }}
        >
          <div style={{ display: "flex" }}>Private by default</div>
          <div style={{ display: "flex", color: "#5F8A76" }}>·</div>
          <div style={{ display: "flex" }}>No bank connection</div>
          <div style={{ display: "flex", color: "#5F8A76" }}>·</div>
          <div style={{ display: "flex" }}>Built for clarity</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
