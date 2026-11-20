import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HclLine } from "./hcl";

const HIGHLIGHT = '"./certs/dummy_upstream_ca.';

const CONFIG = `server {
    bind_address = "127.0.0.1"
    bind_port = "8081"
    socket_path = "/tmp/spire-server/private/api.sock"
    trust_domain = "example.org"
    data_dir = "./.data"
    log_level = "DEBUG"

    # Optional tls_config for terminating server TLS listeners (gRPC TCP,
    # federation bundle endpoint, Prometheus HTTPS). Parsed at startup;
    # min TLS 1.2 floor. See server_full.conf for validation rules and example.
    # tls_config {
    #     min_tls_version = "VersionTLS13"
    #     cipher_suites = ["TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"]
    #     curve_preferences = ["X25519", "secp256r1"]
    # }
}

plugins {
    DataStore "sql" {
        plugin_data {
            database_type = "sqlite3"
            connection_string = "./.data/datastore.sqlite3"
        }
    }

    NodeAttestor "join_token" {
        plugin_data {
        }
    }

    KeyManager "memory" {
        plugin_data = {}
    }

    UpstreamAuthority "disk" {
        plugin_data {
            key_file_path = "./certs/dummy_upstream_ca.key"
            cert_file_path = "./certs/dummy_upstream_ca.crt"
        }
    }
}`;

function markedRange(text: string): [number, number] {
  const start = text.indexOf(HIGHLIGHT);
  if (start < 0) return [-1, -1];
  const end = text.indexOf('"', start + 1);
  return [start, end + 1];
}

export const SpireServerConfig: React.FC = () => {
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
            config/spire-server.conf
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
            const [markStart, markEnd] = markedRange(text);
            return <HclLine key={index} text={text} markStart={markStart} markEnd={markEnd} mark={mark} />;
          })}
        </div>
      </div>
    </div>
  );
};
