import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const Window: React.FC<{ title: string; children: React.ReactNode; progress: number }> = ({
  title,
  children,
  progress,
}) => (
  <div
    style={{
      width: 1220,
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
        padding: "16px 20px 18px",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 18,
        lineHeight: 1.5,
        color: "#f8fafc",
        whiteSpace: "pre",
      }}
    >
      {children}
    </div>
  </div>
);

export const StartAgent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agent = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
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
        padding: 24,
      }}
    >
      <Window title="Terminal" progress={agent}>
        <ShellPrompt command="TOKEN=$(spire-server token generate -spiffeID spiffe://example.org/spire-agent | awk '/Token:/ {print $2}')" />
        <ShellPrompt command='spire-agent run -config config/spire-agent.conf -joinToken "$TOKEN"' />
      </Window>
      <div style={{ opacity: frame < 18 ? 0 : health, width: 1220 }}>
        <Window title="Terminal" progress={1}>
          <ShellPrompt command="spire-agent healthcheck" />
          <div style={{ color: "#cbd5e1" }}>Agent is healthy.</div>
        </Window>
      </div>
    </div>
  );
};
