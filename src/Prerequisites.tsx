import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const TOOLS = ["dirctl", "shadictl", "agentbridge", "spire-server", "spire-agent"];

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

export const Prerequisites: React.FC = () => {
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
        Prerequisites
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 520 }}>
        {TOOLS.map((tool, index) => {
          const item = enter(frame, fps, 8 + index * 6);
          return (
            <div
              key={tool}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                backgroundColor: "#111c2e",
                border: "1px solid rgba(148, 163, 184, 0.28)",
                borderLeft: "4px solid #38bdf8",
                borderRadius: 12,
                padding: "12px 20px",
                ...item,
              }}
            >
              <div style={{ color: "#f8fafc", fontSize: 28, fontWeight: 650 }}>{tool}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
