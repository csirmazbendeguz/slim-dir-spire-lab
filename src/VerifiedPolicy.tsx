import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const colors = {
  key: "#7dd3fc",
  string: "#86efac",
  bool: "#c4b5fd",
  punct: "#94a3b8",
  plain: "#e2e8f0",
} as const;

type Kind = keyof typeof colors;

function yamlTokens(line: string): { text: string; kind: Kind }[] {
  const parts: { text: string; kind: Kind }[] = [];
  let index = 0;
  while (line[index] === " ") index += 1;
  if (index > 0) parts.push({ text: line.slice(0, index), kind: "plain" });
  if (line[index] === "-" && line[index + 1] === " ") {
    parts.push({ text: "-", kind: "punct" });
    parts.push({ text: " ", kind: "plain" });
    index += 2;
  }
  const colon = line.indexOf(":", index);
  if (colon < 0) {
    if (index < line.length) {
      const value = line.slice(index);
      const quoted = value.startsWith("'") || value.startsWith('"');
      parts.push({ text: value, kind: quoted ? "string" : "plain" });
    }
    return parts;
  }
  parts.push({ text: line.slice(index, colon), kind: "key" });
  parts.push({ text: ":", kind: "punct" });
  index = colon + 1;
  if (line[index] === " ") {
    parts.push({ text: " ", kind: "plain" });
    index += 1;
  }
  const value = line.slice(index);
  if (value === "true" || value === "false") parts.push({ text: value, kind: "bool" });
  else if (value) parts.push({ text: value, kind: "string" });
  return parts;
}

const LINES = [
  "policy:",
  "  evaluations:",
  "    - provider: cel",
  "      name: verified-identity",
  "      expressions:",
  "        - 'meta.identity.identity.status == ClaimStatus.CLAIM_STATUS_VERIFIED'",
];

export const VerifiedPolicy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });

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
          width: 1240,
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
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 14,
            }}
          >
            config/dir.yaml
          </span>
        </div>
        <div
          style={{
            padding: "18px 24px 22px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 22,
            lineHeight: 1.45,
            whiteSpace: "pre",
          }}
        >
          {LINES.map((line, index) => (
            <div key={index}>
              {yamlTokens(line).map((part, partIndex) => (
                <span key={partIndex} style={{ color: colors[part.kind] }}>
                  {part.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
