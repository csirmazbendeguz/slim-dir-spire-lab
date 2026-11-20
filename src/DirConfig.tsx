import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const colors = {
  comment: ["#64748b", "#475569"],
  key: ["#7dd3fc", "#075985"],
  string: ["#86efac", "#14532d"],
  bool: ["#c4b5fd", "#5b21b6"],
  punct: ["#94a3b8", "#334155"],
  plain: ["#e2e8f0", "#0b1220"],
} as const;

type Kind = keyof typeof colors;

function yamlTokens(line: string): { text: string; kind: Kind }[] {
  if (line.trimStart().startsWith("#")) return [{ text: line, kind: "comment" }];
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
    if (index < line.length) parts.push({ text: line.slice(index), kind: "plain" });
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

const LINES: { text: string; highlight: boolean }[] = [
  { text: "  identity:", highlight: false },
  { text: "    enabled: true", highlight: false },
  { text: "    interval: 1m", highlight: false },
  { text: "    record_timeout: 1m", highlight: false },
  { text: "    # A spiffe:// claim only verifies against the trust bundle of its trust domain", highlight: false },
  { text: "    # configured here; with none, spiffe:// claims fail. The files are read on every", highlight: false },
  { text: "    # run. YAML only. The path is relative to the directory the daemon is started from.", highlight: false },
  { text: "    # The claim carries only the leaf, so this file must be the CA that signed it.", highlight: false },
  { text: "    spiffe_trust_bundles:", highlight: true },
  { text: "      - trust_domain: example.org", highlight: true },
  { text: "        bundle_file: certs/example.org.pem", highlight: true },
];

export const DirConfig: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const mark = interpolate(frame, [10, 24], [0, 1], {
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
          width: 1180,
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
            fontSize: 20,
            lineHeight: 1.45,
            whiteSpace: "pre",
          }}
        >
          {LINES.map((line, index) => {
            const tone = line.highlight && mark > 0.5 ? 1 : 0;
            const body = yamlTokens(line.text).map((part, partIndex) => (
              <span key={partIndex} style={{ color: colors[part.kind][tone] }}>
                {part.text}
              </span>
            ));
            return (
              <div key={index}>
                {line.highlight ? (
                  <span style={{ backgroundColor: `rgba(251, 191, 36, ${mark})`, borderRadius: 3 }}>{body}</span>
                ) : (
                  body
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
