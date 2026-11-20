import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const BODY = `$ cat secrets/slim-human-seed
f9408de91ac1acd7088a5dfc8a1289566b30e14dd86b67bc2971d4f23da7e0cb

$ cat secrets/member-dids
did:key:z6Mkw7MznSrrAQivCGFGsBts6zge3jJUWReiBgvVA7ZYDEcW
did:key:z6MkqYFp3dkwJMx1ZnJWhGQkqg1RHozWoVMVzwH6gwCuuT5y

$ export SHADI_TMP_DIR="$PWD/secrets"
$ export SLIM_ENDPOINT=127.0.0.1:47357
$ export SHADI_SLIM_AUTH=did
$ export SLIM_HUMAN_SEED="$(cat secrets/slim-human-seed)"
$ export SLIM_MEMBER_DIDS="$(paste -sd, secrets/member-dids)"`;

export const SlimEnv: React.FC = () => {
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
            fontSize: 20,
            lineHeight: 1.45,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          {BODY.split("\n").map((line, index) =>
            line.startsWith("$ ") ? (
              <ShellPrompt key={index} command={line.slice(2)} />
            ) : (
              <div key={index} style={{ color: "#cbd5e1", minHeight: "1.45em" }}>
                {line || " "}
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};
