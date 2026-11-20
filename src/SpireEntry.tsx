import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";
import { ENTRY_ID_AT, ENTRY_PATH_AT } from "./timeline";

export const SpireEntry: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const idMark = interpolate(frame, [ENTRY_ID_AT, ENTRY_ID_AT + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pathMark = interpolate(frame, [ENTRY_PATH_AT, ENTRY_PATH_AT + 14], [0, 1], {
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
          width: 1100,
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
            padding: "18px 24px 20px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 24,
            lineHeight: 1.5,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command="spire-server entry create \\" />
          <ShellPrompt command="  -parentID spiffe://example.org/spire-agent \\" prompt={false} />
          <ShellPrompt
            command="  -spiffeID spiffe://example.org/weather \\"
            prompt={false}
            highlights={[{ text: "spiffe://example.org/weather", mark: idMark }]}
          />
          <ShellPrompt
            command={'  -selector "unix:path:$(realpath agents/weather)"'}
            prompt={false}
            highlights={[{ text: "agents/weather", mark: pathMark }]}
          />
        </div>
      </div>
    </div>
  );
};
