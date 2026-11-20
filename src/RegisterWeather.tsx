import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";
import { REGISTER_TOOL_AT } from "./timeline";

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

export const RegisterWeather: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const weather = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const register = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const toolMark = interpolate(frame, [REGISTER_TOOL_AT, REGISTER_TOOL_AT + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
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
      <Window title="Terminal" progress={weather}>
        <ShellPrompt command="./agents/weather" />
        <div style={{ color: "#cbd5e1" }}>The weather is sunny.</div>
      </Window>
      <div style={{ opacity: frame < 16 ? 0 : register, width: 1220 }}>
        <Window title="Terminal" progress={1}>
          <ShellPrompt command="export SHADI_AGENT_ID=weather" />
          <ShellPrompt command='export AGENTBRIDGE_PROFILES_DIR="$PWD/agents"' />
          <ShellPrompt
            command={'shadictl --net-block --net-allow "$SLIM_ENDPOINT" --read "$PWD" --write "$SHADI_TMP_DIR" -- \\'}
          />
          <ShellPrompt
            command='  agentbridge register --tool weather --slim-endpoint "$SLIM_ENDPOINT"'
            prompt={false}
            highlights={[{ text: "agentbridge register --tool weather", mark: toolMark }]}
          />
          <div style={{ color: "#cbd5e1" }}>ready</div>
        </Window>
      </div>
    </div>
  );
};
