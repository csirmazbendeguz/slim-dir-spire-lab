import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const CID = "baeareiaoo2z5tjjhx55rt2qdfgtni65k6qtk3kqxg4iz7fzrms4bfqh2xi";
const CHECKED = "2026-11-20T17:32:00Z";

const ResultLine: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ color: "#cbd5e1" }}>
    {label}
    {children}
  </div>
);

const Verified: React.FC = () => (
  <>
    <span style={{ color: "#86efac" }}>verified</span>
    {` spiffe://example.org/weather (checked ${CHECKED})`}
  </>
);

export const IdentityStatus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0b1220",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 28,
      }}
    >
      <div
        style={{
          width: 1240,
          backgroundColor: "#111827",
          border: "1px solid rgba(148, 163, 184, 0.28)",
          borderRadius: 14,
          overflow: "hidden",
          opacity: progress,
          transform: `translateY(${interpolate(progress, [0, 1], [16, 0])}px)`,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div
          style={{
            height: 40,
            backgroundColor: "#1f2937",
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 16px",
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#f87171" }} />
          <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#fbbf24" }} />
          <span style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#4ade80" }} />
          <span
            style={{
              marginLeft: 12,
              color: "#94a3b8",
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: 14,
            }}
          >
            Terminal
          </span>
        </div>
        <div
          style={{
            padding: "18px 24px 22px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 20,
            lineHeight: 1.55,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command='dirctl --server-addr localhost:8888 identity status "$CID"' />
          <ResultLine label="Record:   ">{CID}</ResultLine>
          <ResultLine label="Identity: ">
            <Verified />
          </ResultLine>
          <ResultLine label="Owner:    ">
            <Verified />
          </ResultLine>
        </div>
      </div>
    </div>
  );
};
