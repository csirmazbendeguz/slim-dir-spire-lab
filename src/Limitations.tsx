import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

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

export const Limitations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const title = enter(frame, fps, 0);
  const card = enter(frame, fps, 8);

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
        Limitations
      </div>
      <div
        style={{
          width: 1040,
          backgroundColor: "#111c2e",
          border: "1px solid rgba(148, 163, 184, 0.28)",
          borderLeft: "4px solid #f87171",
          borderRadius: 16,
          padding: "28px 32px",
          ...card,
        }}
      >
        <div
          style={{
            color: "#f87171",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 1.2,
            textTransform: "uppercase",
          }}
        >
          GitHub issue
        </div>
        <div style={{ color: "#f8fafc", fontSize: 32, fontWeight: 700, marginTop: 12, lineHeight: 1.3 }}>
          SPIFFE identity verification automation
        </div>
        <div
          style={{
            color: "#7dd3fc",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 22,
            fontWeight: 650,
            marginTop: 18,
          }}
        >
          https://github.com/agntcy/dir-runtime/issues/140
        </div>
      </div>
    </div>
  );
};
