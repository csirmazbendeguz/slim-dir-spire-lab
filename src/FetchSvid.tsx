import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShellPrompt } from "./shell";

const KEY = `-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgVepJLo48+RclTezS
0RLaGoS+nDh7dcNSDRAlcJ6IjzShRANCAASbZW7uObWFYkaA4dmqhtI5X3suJjMD
n9YdgfhUo0hnONrhW4mrq6h2ITH3ZEsnap5CEKq7mkmcFZoJZe/vpiE9
-----END PRIVATE KEY-----`;

const LEAF = `-----BEGIN CERTIFICATE-----
MIICFjCCAbugAwIBAgIQHKxvjU0ZaGVDo9T3dRvknzAKBggqhkjOPQQDAjBQMQsw
CQYDVQQGEwJVUzEPMA0GA1UEChMGU1BJRkZFMTAwLgYDVQQFEycyNTc2NzM4Njcx
Mjk1NTQwOTIyOTA3MjUwMzQ5MTc1MTkwNTY4MTAwHhcNMjYxMTE5MTEwNDE4WhcN
MjYxMTE5MTIwNDI4WjAdMQswCQYDVQQGEwJVUzEOMAwGA1UEChMFU1BJUkUwWTAT
BgcqhkjOPQIBBggqhkjOPQMBBwNCAASbZW7uObWFYkaA4dmqhtI5X3suJjMDn9Yd
gfhUo0hnONrhW4mrq6h2ITH3ZEsnap5CEKq7mkmcFZoJZe/vpiE9o4GpMIGmMA4G
A1UdDwEB/wQEAwIDqDAdBgNVHSUEFjAUBggrBgEFBQcDAQYIKwYBBQUHAwIwDAYD
VR0TAQH/BAIwADAdBgNVHQ4EFgQUZeX6gxQzF8n1KmhafrPxEdiG6dgwHwYDVR0j
BBgwFoAUoDCFXCfkRnFwt7+A74LoAYyiWPQwJwYDVR0RBCAwHoYcc3BpZmZlOi8v
ZXhhbXBsZS5vcmcvd2VhdGhlcjAKBggqhkjOPQQDAgNJADBGAiEAsVBvm4n+D4ao
TKVSZhXVVe4XAex47SJ6pDBetnMQaawCIQCK2uPUbtUFIDQCYRPtOtj+ePOE0cPH
4JmRB+1CrNqNvA==
-----END CERTIFICATE-----`;

export const FetchSvid: React.FC = () => {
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
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: 14,
            }}
          >
            Terminal
          </span>
        </div>
        <div
          style={{
            padding: "12px 22px 14px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 15,
            lineHeight: 1.32,
            color: "#f8fafc",
            whiteSpace: "pre",
          }}
        >
          <ShellPrompt command="./agents/weather --fetch-svids" />
          <ShellPrompt command="awk '/-----BEGIN CERTIFICATE-----/{n++} n==1' svids/weather/svid.0.pem > svids/weather/leaf.pem" />
          <ShellPrompt command="cat svids/weather/svid.0.key" />
          <div style={{ color: "#cbd5e1" }}>{KEY}</div>
          <ShellPrompt command="cat svids/weather/leaf.pem" />
          <div style={{ color: "#cbd5e1" }}>{LEAF}</div>
        </div>
      </div>
    </div>
  );
};
