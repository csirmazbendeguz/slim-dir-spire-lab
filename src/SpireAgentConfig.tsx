import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HclLine } from "./hcl";
import { AGENT_CONF_ATTESTOR_AT, AGENT_CONF_VOICE_FROM } from "./timeline";

const CERT_HIGHLIGHT = '"./certs/dummy_upstream_ca.crt"';
const ATTESTOR_HIGHLIGHTS = ["discover_workload_path = true", "workload_size_limit = -1"];

const CONFIG = `agent {
    data_dir = "./.data"
    log_level = "DEBUG"
    server_address = "127.0.0.1"
    server_port = "8081"
    socket_path ="/tmp/spire-agent/public/api.sock"
    trust_bundle_path = "./certs/dummy_upstream_ca.crt"
    trust_domain = "example.org"

    # Optional tls_config for terminating agent TLS listeners (SPIFFE Broker
    # API, Prometheus HTTPS). Not applied to outbound server gRPC. Parsed at
    # startup; min TLS 1.2 floor. See agent_full.conf for validation rules.
    # tls_config {
    #     min_tls_version = "VersionTLS13"
    #     cipher_suites = ["TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"]
    #     curve_preferences = ["X25519", "secp256r1"]
    # }
}

plugins {
    NodeAttestor "join_token" {
        plugin_data {
        }
    }
    KeyManager "disk" {
        plugin_data {
            directory = "./.data"
        }
    }
    WorkloadAttestor "unix" {
        plugin_data {
            discover_workload_path = true
            workload_size_limit = -1
        }
    }
}`;

function markedRange(text: string): [number, number, number] {
  if (text.includes(CERT_HIGHLIGHT)) {
    const start = text.indexOf(CERT_HIGHLIGHT);
    return [start, start + CERT_HIGHLIGHT.length, 0];
  }
  const attestor = ATTESTOR_HIGHLIGHTS.find((value) => text.includes(value));
  if (!attestor) return [-1, -1, 1];
  const start = text.indexOf(attestor);
  return [start, start + attestor.length, 1];
}

export const SpireAgentConfig: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const certMark = interpolate(frame, [AGENT_CONF_VOICE_FROM, AGENT_CONF_VOICE_FROM + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const attestorMark = interpolate(frame, [AGENT_CONF_ATTESTOR_AT, AGENT_CONF_ATTESTOR_AT + 14], [0, 1], {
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
        padding: 12,
      }}
    >
      <div
        style={{
          width: 980,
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
            height: 32,
            backgroundColor: "#1f2937",
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 14px",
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
            config/spire-agent.conf
          </span>
        </div>
        <div
          style={{
            padding: "8px 18px 10px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 14,
            lineHeight: 1.12,
            whiteSpace: "pre",
          }}
        >
          {CONFIG.split("\n").map((text, index) => {
            const [markStart, markEnd, which] = markedRange(text);
            return (
              <HclLine
                key={index}
                text={text}
                markStart={markStart}
                markEnd={markEnd}
                mark={which === 0 ? certMark : attestorMark}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
