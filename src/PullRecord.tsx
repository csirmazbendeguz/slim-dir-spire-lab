import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";
import { PULL_NAME_AT, PULL_SLIM_AT } from "./timeline";

const RECORD = `{
  "name": "example.org/weather",
  "version": "v1.0.0",
  "description": "Dummy weather agent. Reachable on SLIM at the name in agntcy.lab/slim-name. Any request gets the same reply.",
  "schema_version": "1.0.0",
  "annotations": {
    "agntcy.dir/owner": "spiffe://example.org/weather",
    "agntcy.dir/identity": "spiffe://example.org/weather",
    "agntcy.lab/slim-name": "agntcy/shadi/weather-a2a"
  },
  "skills": [
    {
      "id": 103,
      "name": "natural_language_processing/information_retrieval_synthesis"
    }
  ],
  "authors": ["lab"],
  "created_at": "2026-11-18T00:00:00Z",
  "locators": [
    {
      "type": "url",
      "urls": ["https://example.org/weather"]
    }
  ]
}`;

const punctuation = new Set("{}[],:");

const colors = {
  key: ["#7dd3fc", "#075985"],
  string: ["#86efac", "#14532d"],
  number: ["#fbbf24", "#92400e"],
  punct: ["#94a3b8", "#334155"],
  plain: ["#e2e8f0", "#0b1220"],
} as const;

function tokens(line: string) {
  const parts: { text: string; kind: keyof typeof colors }[] = [];
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (char === '"') {
      let end = index + 1;
      while (end < line.length) {
        if (line[end] === "\\") {
          end += 2;
          continue;
        }
        if (line[end] === '"') {
          end += 1;
          break;
        }
        end += 1;
      }
      let look = end;
      while (look < line.length && line[look] === " ") look += 1;
      parts.push({ text: line.slice(index, end), kind: line[look] === ":" ? "key" : "string" });
      index = end;
      continue;
    }
    if (char >= "0" && char <= "9") {
      let end = index + 1;
      while (end < line.length && line[end] >= "0" && line[end] <= "9") end += 1;
      parts.push({ text: line.slice(index, end), kind: "number" });
      index = end;
      continue;
    }
    if (punctuation.has(char)) {
      parts.push({ text: char, kind: "punct" });
      index += 1;
      continue;
    }
    let end = index + 1;
    while (
      end < line.length &&
      line[end] !== '"' &&
      !punctuation.has(line[end]) &&
      !(line[end] >= "0" && line[end] <= "9")
    ) {
      end += 1;
    }
    parts.push({ text: line.slice(index, end), kind: "plain" });
    index = end;
  }
  return parts;
}

const JsonLine: React.FC<{
  line: string;
  ranges: { start: number; end: number; mark: number }[];
}> = ({ line, ranges }) => {
  let cursor = 0;
  const nodes: React.ReactNode[] = [];
  tokens(line).forEach((part, partIndex) => {
    const start = cursor;
    const end = cursor + part.text.length;
    cursor = end;
    const cuts = [start, end];
    for (const range of ranges) {
      if (range.start > start && range.start < end) cuts.push(range.start);
      if (range.end > start && range.end < end) cuts.push(range.end);
    }
    cuts.sort((a, b) => a - b);
    for (let index = 0; index < cuts.length - 1; index += 1) {
      const pieceStart = cuts[index];
      const pieceEnd = cuts[index + 1];
      const mark = ranges.reduce(
        (best, range) => (pieceStart >= range.start && pieceEnd <= range.end ? Math.max(best, range.mark) : best),
        0,
      );
      nodes.push(
        <span
          key={`${partIndex}-${pieceStart}`}
          style={{
            color: colors[part.kind][mark > 0.5 ? 1 : 0],
            backgroundColor: mark > 0 ? `rgba(251, 191, 36, ${mark})` : "transparent",
            borderRadius: 3,
          }}
        >
          {line.slice(pieceStart, pieceEnd)}
        </span>,
      );
    }
  });
  return <div>{nodes}</div>;
};

export const PullRecord: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const slimMark = interpolate(frame, [PULL_SLIM_AT, PULL_SLIM_AT + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const nameMark = interpolate(frame, [PULL_NAME_AT, PULL_NAME_AT + 14], [0, 1], {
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
        padding: 16,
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
            height: 36,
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
            Terminal
          </span>
        </div>
        <div
          style={{
            padding: "10px 18px 12px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 16,
            lineHeight: 1.28,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command='dirctl --server-addr localhost:8888 pull "$CID" --output json' />
          {RECORD.split("\n").map((line, index) => {
            const field = line.indexOf('"agntcy.lab/slim-name"');
            const ranges =
              field < 0
                ? []
                : [
                    { start: field, end: field + '"agntcy.lab/slim-name"'.length, mark: slimMark },
                    { start: line.indexOf("weather"), end: line.indexOf("weather") + "weather".length, mark: nameMark },
                  ];
            return <JsonLine key={index} line={line} ranges={ranges} />;
          })}
        </div>
      </div>
    </div>
  );
};
