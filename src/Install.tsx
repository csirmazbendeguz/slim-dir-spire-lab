import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const GROUPS = [
  {
    label: "dirctl",
    lines: [
      "brew tap agntcy/dir https://github.com/agntcy/dir",
      "brew trust agntcy/dir",
      "brew install dirctl",
    ],
  },
  {
    label: "shadictl and agentbridge",
    lines: [
      "brew tap agntcy/shadi https://github.com/agntcy/shadi",
      "brew trust agntcy/shadi",
      "brew install agntcy/shadi/shadictl agntcy/shadi/agentbridge",
    ],
  },
  {
    label: "spire-server and spire-agent",
    lines: [
      "git clone https://github.com/spiffe/spire.git",
      "cd spire",
      "make",
    ],
  },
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

export const Install: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
        gap: 16,
        padding: "36px 48px",
      }}
    >
      {GROUPS.map((group, index) => {
        const item = enter(frame, fps, index * 8);
        return (
          <div
            key={group.label}
            style={{
              width: 1080,
              backgroundColor: "#111c2e",
              border: "1px solid rgba(148, 163, 184, 0.28)",
              borderLeft: "4px solid #38bdf8",
              borderRadius: 14,
              padding: "14px 22px 16px",
              ...item,
            }}
          >
            <div style={{ color: "#7dd3fc", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
              {group.label}
            </div>
            <div
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 22,
                lineHeight: 1.45,
                color: "#f8fafc",
                whiteSpace: "pre",
              }}
            >
              {group.lines.map((line) => (
                <ShellPrompt key={line} command={line} prompt={false} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
