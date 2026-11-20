import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const Window: React.FC<{ title: string; children: React.ReactNode; progress: number }> = ({
  title,
  children,
  progress,
}) => (
  <div
    style={{
      width: 1080,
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
        {title}
      </span>
    </div>
    <div
      style={{
        padding: "18px 22px 20px",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 26,
        lineHeight: 1.45,
        color: "#f8fafc",
        whiteSpace: "pre",
      }}
    >
      {children}
    </div>
  </div>
);

export const StartServer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const server = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const health = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0b1220",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: 36,
      }}
    >
      <Window title="Terminal" progress={frame < 0 ? 0 : server}>
        <ShellPrompt command="spire-server run -config config/spire-server.conf" />
      </Window>
      <div style={{ opacity: frame < 18 ? 0 : health, width: 1080 }}>
        <Window title="Terminal" progress={1}>
          <ShellPrompt command="spire-server healthcheck" />
          <div style={{ color: "#cbd5e1" }}>Server is healthy.</div>
        </Window>
      </div>
    </div>
  );
};
