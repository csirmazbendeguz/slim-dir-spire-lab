import { interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AGENT_AT, DIRECTORY_AT, SPIRE_AT } from "./timeline";

const AGENT = { top: 8, width: 500, height: 214 };
const DIRECTORY = { top: 292, width: 680 };

const NAME = "example.org/weather";
const SPIFFE_ID = "spiffe://example.org/weather";

const enter = (frame: number, fps: number, delay: number) => {
  if (frame < delay) {
    return { opacity: 0, transform: "translateY(18px)" };
  }
  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  return {
    opacity: progress,
    transform: `translateY(${interpolate(progress, [0, 1], [18, 0])}px)`,
  };
};

const box = (top: number, width: number, height?: number): React.CSSProperties => ({
  position: "absolute",
  top,
  left: "50%",
  width,
  height,
  marginLeft: -width / 2,
});

export const Architecture: React.FC<{
  settled?: boolean;
  claimArrow?: boolean;
  verified?: boolean;
  failed?: boolean;
  failedAt?: number;
}> = ({
  settled = false,
  claimArrow = false,
  verified = false,
  failed = false,
  failedAt,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = settled ? rawFrame + SPIRE_AT + 80 : rawFrame;
  const { fps } = useVideoConfig();
  const fade = settled
    ? interpolate(rawFrame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;
  const agentHeight = claimArrow ? 250 : AGENT.height;
  const directoryTop = claimArrow ? 332 : DIRECTORY.top;

  const agent = enter(frame, fps, AGENT_AT);
  const directory = enter(frame, fps, DIRECTORY_AT);
  const record = enter(frame, fps, DIRECTORY_AT + 8);
  const identity = enter(frame, fps, SPIRE_AT + 6);
  const owner = enter(frame, fps, SPIRE_AT + 14);

  const grown =
    frame < SPIRE_AT
      ? 0
      : spring({
          frame: frame - SPIRE_AT,
          fps,
          config: { damping: 18, stiffness: 120 },
        });
  const directoryHeight = interpolate(grown, [0, 1], [168, 286]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0b1220",
        fontFamily: "Inter, system-ui, sans-serif",
        opacity: fade,
      }}
    >
      <div style={{ ...box(AGENT.top, AGENT.width, agentHeight), ...agent, zIndex: 2 }}>
        <Robot>
          <NameMark />
          {claimArrow ? <SvidFiles /> : null}
        </Robot>
        <SpeechBubble />
      </div>
      <div
        style={{
          ...box(directoryTop, DIRECTORY.width, directoryHeight),
          ...directory,
          zIndex: 2,
        }}
      >
        <Card accent="#6ee7b7" title="Directory">
          <div
            style={{
              marginTop: 14,
              borderRadius: 14,
              backgroundColor: "#0b1220",
              border: "1px solid rgba(110, 231, 183, 0.45)",
              padding: "12px 16px 10px",
              ...record,
            }}
          >
            <NameMark />
            <div
              style={{
                marginTop: interpolate(grown, [0, 1], [0, 8]),
                maxHeight: interpolate(grown, [0, 1], [0, 100]),
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <Claim label="identity" value={SPIFFE_ID} style={identity} verified={verified} failed={failed} failedAt={failedAt} />
              <Claim label="owner" value={SPIFFE_ID} style={owner} verified={verified} failed={failed} failedAt={failedAt} />
            </div>
          </div>
        </Card>
      </div>
      {claimArrow ? <ClaimArrow start={AGENT.top + agentHeight + 8} end={directoryTop} /> : null}
    </div>
  );
};

const ClaimArrow: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const head = 12;
  const tip = end - 2;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
      <svg width="1280" height="720" style={{ position: "absolute", inset: 0 }}>
        <line
          x1="640"
          y1={start}
          x2="640"
          y2={tip - head}
          stroke="#38bdf8"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon points={`640,${tip} 632,${tip - head} 648,${tip - head}`} fill="#38bdf8" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 664,
          top: start + (end - start) / 2 - 14,
          color: "#f8fafc",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 20,
          fontWeight: 650,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ color: "#7dd3fc" }}>dirctl</span> identity claim
      </div>
    </div>
  );
};

const SvidFiles: React.FC = () => {
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
      {["svid.0.key", "svid.0.pem"].map((name) => (
        <div
          key={name}
          style={{
            borderRadius: 8,
            backgroundColor: "#0b1220",
            border: "1px solid rgba(125, 211, 252, 0.55)",
            color: "#e2e8f0",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 15,
            fontWeight: 650,
            padding: "6px 10px",
          }}
        >
          {name}
        </div>
      ))}
    </div>
  );
};

const SpeechBubble: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        left: "100%",
        top: 28,
        marginLeft: 28,
        width: "max-content",
        borderRadius: 18,
        backgroundColor: "#162033",
        border: "2px solid #38bdf8",
        color: "#f8fafc",
        fontSize: 22,
        fontWeight: 650,
        lineHeight: 1.35,
        whiteSpace: "nowrap",
        padding: "14px 16px",
        boxShadow: "0 12px 28px rgba(0, 0, 0, 0.28)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -12,
          top: 26,
          width: 0,
          height: 0,
          borderTop: "8px solid transparent",
          borderBottom: "8px solid transparent",
          borderRight: "12px solid #38bdf8",
        }}
      />
      The weather is sunny.
    </div>
  );
};

const Claim: React.FC<{
  label: string;
  value: string;
  style: React.CSSProperties;
  verified?: boolean;
  failed?: boolean;
  failedAt?: number;
}> = ({ label, value, style, verified = false, failed = false, failedAt }) => {
  return (
    <div
      style={{
        width: 460,
        borderRadius: 8,
        backgroundColor: "#111c2e",
        border: "1px solid rgba(125, 211, 252, 0.4)",
        padding: "6px 12px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        ...style,
      }}
    >
      <div
        style={{
          color: "#7dd3fc",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 0.8,
          textTransform: "uppercase",
          width: 72,
          textAlign: "left",
        }}
      >
        {label}
      </div>
      <div style={{ color: "#f8fafc", fontSize: 15, fontWeight: 650, whiteSpace: "nowrap" }}>{value}</div>
      {failedAt !== undefined ? (
        <StatusMark at={failedAt} />
      ) : failed ? (
        <FailedMark />
      ) : verified ? (
        <VerifiedMark />
      ) : null}
    </div>
  );
};

const StatusMark: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  const active = t >= 0;
  const color = active ? interpolateColors(t, [0, 8], ["#4ade80", "#f87171"]) : "#4ade80";
  const pulse = active
    ? interpolate(t, [0, 5, 14], [1, 1.35, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const checkOpacity = active
    ? interpolate(t, [0, 5], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const xIn = active
    ? spring({
        frame: Math.max(0, t - 4),
        fps,
        config: { damping: 11, stiffness: 220 },
      })
    : 0;
  const checkScale = 0.5 + 0.5 * checkOpacity;

  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 18 18"
      style={{ marginLeft: "auto", flexShrink: 0, transform: `scale(${pulse})` }}
      aria-hidden
    >
      <circle cx="9" cy="9" r="9" fill={color} />
      <g opacity={checkOpacity} transform={`translate(9 9) scale(${checkScale}) translate(-9 -9)`}>
        <path
          d="M5 9.2 L7.7 11.8 L13.2 6.3"
          fill="none"
          stroke="#0b1220"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g opacity={xIn} transform={`translate(9 9) scale(${0.4 + 0.6 * xIn}) translate(-9 -9)`}>
        <path
          d="M6 6 L12 12 M12 6 L6 12"
          fill="none"
          stroke="#0b1220"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

const FailedMark: React.FC = () => {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" style={{ marginLeft: "auto", flexShrink: 0 }} aria-hidden>
      <circle cx="9" cy="9" r="9" fill="#f87171" />
      <path
        d="M6 6 L12 12 M12 6 L6 12"
        fill="none"
        stroke="#0b1220"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};

const VerifiedMark: React.FC = () => {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" style={{ marginLeft: "auto", flexShrink: 0 }} aria-hidden>
      <circle cx="9" cy="9" r="9" fill="#4ade80" />
      <path
        d="M5 9.2 L7.7 11.8 L13.2 6.3"
        fill="none"
        stroke="#0b1220"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const NameMark: React.FC = () => {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Sun />
      <div style={{ color: "#f8fafc", fontSize: 26, fontWeight: 700, letterSpacing: -0.3 }}>
        {NAME}
      </div>
    </div>
  );
};

const Sun: React.FC = () => {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4;
    return {
      x1: 16 + Math.cos(angle) * 9,
      y1: 16 + Math.sin(angle) * 9,
      x2: 16 + Math.cos(angle) * 13.5,
      y2: 16 + Math.sin(angle) * 13.5,
    };
  });
  return (
    <svg width={32} height={32} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="6" fill="#fbbf24" />
      {rays.map((ray) => (
        <line
          key={`${ray.x1}-${ray.y1}`}
          {...ray}
          stroke="#fbbf24"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

const Robot: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const eye: React.CSSProperties = {
    width: 14,
    height: 14,
    borderRadius: 999,
    backgroundColor: "#f8fafc",
    boxShadow: "inset 0 0 0 4px #0b1220",
  };
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: 8, height: 14, borderRadius: 4, backgroundColor: "#38bdf8" }} />
      <div
        style={{
          width: 120,
          height: 64,
          marginTop: -2,
          borderRadius: 36,
          backgroundColor: "#111c2e",
          border: "3px solid #38bdf8",
          boxShadow: "0 10px 24px rgba(0, 0, 0, 0.28)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
        }}
      >
        <div style={eye} />
        <div style={eye} />
      </div>
      <div style={{ position: "relative", marginTop: 8, width: "92%", flex: 1 }}>
        <div
          style={{
            position: "absolute",
            left: -18,
            top: 22,
            width: 18,
            height: 52,
            borderRadius: 10,
            backgroundColor: "#111c2e",
            border: "3px solid #38bdf8",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -18,
            top: 22,
            width: 18,
            height: 52,
            borderRadius: 10,
            backgroundColor: "#111c2e",
            border: "3px solid #38bdf8",
          }}
        />
        <div
          style={{
            height: "100%",
            boxSizing: "border-box",
            backgroundColor: "#111c2e",
            border: "3px solid #38bdf8",
            borderRadius: 26,
            boxShadow: "0 16px 40px rgba(0, 0, 0, 0.28)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const Card: React.FC<{
  accent: string;
  title: string;
  children?: React.ReactNode;
}> = ({ accent, title, children }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
        backgroundColor: "#111c2e",
        border: "1px solid rgba(148, 163, 184, 0.28)",
        borderTop: `3px solid ${accent}`,
        borderRadius: 18,
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.28)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: 18,
        color: "#f8fafc",
      }}
    >
      <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.4 }}>{title}</div>
      {children}
    </div>
  );
};
