import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const OUTPUT = `-----BEGIN CERTIFICATE-----
MIICEjCCAZigAwIBAgIQThjuG5GYdU0EGzcNHAqL7TAKBggqhkjOPQQDAzAeMQsw
CQYDVQQGEwJVUzEPMA0GA1UECgwGU1BJRkZFMB4XDTI2MTEyMDEzMzE0MloXDTI2
MTEyMTEzMzE1MlowUDELMAkGA1UEBhMCVVMxDzANBgNVBAoTBlNQSUZGRTEwMC4G
A1UEBRMnMjEyOTUwNjM2MTExMTAwMzAxODIyMTA2OTk2NzcxMjYyMDQ4NDU3MFkw
EwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEzoS+9jAR0QFqtapH80Z3Ztn7Q0WPetnE
+x2zuXmWAlbJd4JWknH/vDmHzjUHddOdXuvFoiy4JmQI83jym83TwqOBhTCBgjAO
BgNVHQ8BAf8EBAMCAQYwDwYDVR0TAQH/BAUwAwEB/zAdBgNVHQ4EFgQUNmWYhI99
JBeodTEhlWM8C/R0SUowHwYDVR0jBBgwFoAUkorjYMaqp89q/40XFrAEaqYcEP8w
HwYDVR0RBBgwFoYUc3BpZmZlOi8vZXhhbXBsZS5vcmcwCgYIKoZIzj0EAwMDaAAw
ZQIxAJ5a59yfvWDO2YBSaY4G4x5z6UB2oSYdi6ZBpp1tXOvUtOjnqNRMPIBm0LW3
NzfSxwIwD1z7FzIBKyYigpjCz7oMkeeI07t2K1gI5q7bsOv0exqauBzonCbuF02T
MxtYNo4U
-----END CERTIFICATE-----`;

export const ServerCa: React.FC = () => {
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
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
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
            padding: "14px 22px 16px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 16,
            lineHeight: 1.35,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command="python3 scripts/server-ca.py > certs/example.org.pem" />
          <ShellPrompt command="cat certs/example.org.pem" />
          {OUTPUT.split("\n").map((line, index) => (
            <div key={index} style={{ color: "#cbd5e1" }}>
              {line || " "}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          width: 1100,
          backgroundColor: "#111827",
          border: "1px solid rgba(148, 163, 184, 0.28)",
          borderRadius: 14,
          padding: "16px 24px",
          opacity: progress,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div style={{ color: "#e2e8f0", fontFamily: "Inter, system-ui, sans-serif", fontSize: 22 }}>
          SPIFFE Helper
        </div>
        <div
          style={{
            marginTop: 6,
            color: "#7dd3fc",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 22,
          }}
        >
          https://github.com/spiffe/spiffe-helper
        </div>
      </div>
    </div>
  );
};
