import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";
import { CALL_AGENT_AT } from "./timeline";

export const CallAgent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const nameMark = interpolate(frame, [CALL_AGENT_AT, CALL_AGENT_AT + 14], [0, 1], {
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
        alignItems: "center",
        justifyContent: "center",
        padding: 28,
      }}
    >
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
            Terminal
          </span>
        </div>
        <div
          style={{
            padding: "16px 22px 18px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 22,
            lineHeight: 1.5,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command="export SHADI_AGENT_ID=avatar" />
          <ShellPrompt command={'agentbridge delegate "What\'s the weather?" \\'} />
          <ShellPrompt
            command='  --to weather --endpoint "$SLIM_ENDPOINT" --agent-id avatar'
            prompt={false}
            highlights={[{ text: "weather", mark: nameMark }]}
          />
          <div style={{ color: "#cbd5e1" }}>The weather is sunny.</div>
        </div>
      </div>
    </div>
  );
};
