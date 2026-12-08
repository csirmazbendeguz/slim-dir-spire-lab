import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SOLUTIONS_MTLS_FROM, SOLUTIONS_SIDECAR_FROM } from "./timeline";

const ITEMS = [
  { n: "1", label: "sidecar service", at: SOLUTIONS_SIDECAR_FROM },
  { n: "2", label: "mTLS", at: SOLUTIONS_MTLS_FROM },
];

const enter = (frame: number, fps: number, delay: number) => {
  if (frame < delay) {
    return { opacity: 0, transform: "translateY(16px)" };
  }
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  return {
    opacity: progress,
    transform: `translateY(${interpolate(progress, [0, 1], [16, 0])}px)`,
  };
};

export const Solutions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = enter(frame, fps, 0);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0b1220",
        fontFamily: "Inter, system-ui, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      <div
        style={{
          color: "#f8fafc",
          fontSize: 64,
          fontWeight: 700,
          letterSpacing: -1,
          ...title,
        }}
      >
        Solutions
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 760 }}>
        {ITEMS.map((item) => {
          const shown = enter(frame, fps, item.at);
          return (
            <div
              key={item.n}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 18,
                backgroundColor: "#111c2e",
                border: "1px solid rgba(148, 163, 184, 0.28)",
                borderLeft: "4px solid #38bdf8",
                borderRadius: 14,
                padding: "18px 24px",
                ...shown,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 999,
                  backgroundColor: "#0b1220",
                  border: "2px solid #38bdf8",
                  color: "#7dd3fc",
                  fontSize: 22,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {item.n}
              </div>
              <div style={{ color: "#f8fafc", fontSize: 32, fontWeight: 650 }}>{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
