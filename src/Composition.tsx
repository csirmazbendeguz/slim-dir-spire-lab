import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Composition,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Architecture } from "./Architecture";
import { Limitations } from "./Limitations";
import { Solutions } from "./Solutions";
import { FetchSvid } from "./FetchSvid";
import { IdentityClaim } from "./IdentityClaim";
import { IdentityStatus } from "./IdentityStatus";
import { IdentitySearch } from "./IdentitySearch";
import { PullRecord } from "./PullRecord";
import { CallAgent } from "./CallAgent";
import { VerifiedPolicy } from "./VerifiedPolicy";
import { Install } from "./Install";
import { Prerequisites } from "./Prerequisites";
import { RootCertificate } from "./RootCertificate";
import { SpireAgentConfig } from "./SpireAgentConfig";
import { SpireServerConfig } from "./SpireServerConfig";
import { DelegateWeather } from "./DelegateWeather";
import { DirConfig } from "./DirConfig";
import { StartDirectory } from "./StartDirectory";
import { WeatherRecord } from "./WeatherRecord";
import { PushRecord } from "./PushRecord";
import { RegisterWeather } from "./RegisterWeather";
import { SpireEntry } from "./SpireEntry";
import { ServerCa } from "./ServerCa";
import { SlimEnv } from "./SlimEnv";
import { SlimNode } from "./SlimNode";
import { StartAgent } from "./StartAgent";
import { StartServer } from "./StartServer";
import {
  AGENT_AT,
  AGENT_CONF_ATTESTOR_AT,
  AGENT_CONF_DURATION,
  AGENT_CONF_FROM,
  AGENT_CONF_VOICE_FROM,
  CERT_DURATION,
  CERT_FROM,
  CERT_VOICE_FROM,
  DELEGATE_DURATION,
  DELEGATE_FROM,
  DELEGATE_VOICE_FROM,
  DIR_CONF_DURATION,
  DIR_CONF_FROM,
  DIR_CONF_VOICE_FROM,
  DIR_DAEMON_DURATION,
  DIR_DAEMON_FROM,
  DIR_DAEMON_VOICE_FROM,
  ENTRY_COMMAND_AT,
  ENTRY_DURATION,
  ENTRY_FROM,
  ENTRY_VOICE_FROM,
  CLAIM_DURATION,
  CLAIM_FROM,
  CLAIM_NOTE_AT,
  CLAIM_VOICE_FROM,
  PROD_ARROW_AT,
  PROD_DURATION,
  PROD_FROM,
  DONE_DURATION,
  DONE_FROM,
  DONE_VOICE_FROM,
  STATUS_DURATION,
  STATUS_FROM,
  STATUS_VOICE_FROM,
  SEARCH_DURATION,
  SEARCH_FROM,
  SEARCH_VOICE_FROM,
  PULL_DURATION,
  PULL_FROM,
  PULL_NAME_FROM,
  PULL_VOICE_FROM,
  CALL_DURATION,
  CALL_FROM,
  CALL_VOICE_FROM,
  OUTRO_DURATION,
  OUTRO_FAILED_AT,
  OUTRO_FROM,
  OUTRO_VOICE_FROM,
  LIMIT_AUTO_FROM,
  LIMIT_DURATION,
  LIMIT_FROM,
  LIMIT_NOW_FROM,
  LIMIT_VOICE_FROM,
  SOLUTIONS_DISCUSS_FROM,
  SOLUTIONS_DURATION,
  SOLUTIONS_FROM,
  SOLUTIONS_MTLS_FROM,
  SOLUTIONS_SIDECAR_FROM,
  SOLUTIONS_VOICE_FROM,
  CLOSE_DURATION,
  CLOSE_FROM,
  CLOSE_VOICE_FROM,
  POLICY_DURATION,
  POLICY_FROM,
  POLICY_VOICE_FROM,
  PROD_KEY_AT,
  PROD_VOICE_FROM,
  FETCH_DURATION,
  FETCH_FROM,
  FETCH_VOICE_FROM,
  DIAGRAM_DURATION,
  DIAGRAM_FROM,
  DIRECTORY_AT,
  HELLO_DURATION,
  HELLO_VOICE_FROM,
  INSTALL_DURATION,
  INSTALL_FROM,
  INSTALL_VOICE_FROM,
  PREREQ_DURATION,
  PREREQ_FROM,
  PREREQ_VOICE_FROM,
  PUSH_DURATION,
  PUSH_FROM,
  PUSH_VOICE_FROM,
  RECORD_DURATION,
  RECORD_FROM,
  RECORD_NOTE_AT,
  RECORD_VOICE_FROM,
  SETUP_DURATION,
  SETUP_FROM,
  SETUP_VOICE_FROM,
  REGISTER_DURATION,
  REGISTER_FROM,
  REGISTER_VOICE_FROM,
  SERVER_CA_DURATION,
  SERVER_CA_FROM,
  SERVER_CA_NOTE_AT,
  SERVER_CA_VOICE_FROM,
  SERVER_CONF_DURATION,
  SERVER_CONF_FROM,
  SERVER_CONF_VOICE_FROM,
  SLIM_ENV_DURATION,
  SLIM_ENV_FROM,
  SLIM_ENV_VOICE_FROM,
  SLIM_NODE_DURATION,
  SLIM_NODE_FROM,
  SLIM_NODE_VOICE_FROM,
  SPIRE_AT,
  START_AGENT_DURATION,
  START_AGENT_FROM,
  START_AGENT_VOICE_FROM,
  START_SERVER_DURATION,
  START_SERVER_FROM,
  START_SERVER_VOICE_FROM,
  TOTAL_FRAMES,
} from "./timeline";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

export const MyComposition = () => {
  return (
    <Composition
      id="HelloWorld"
      component={MyComponent}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1280}
      height={720}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const MyComponent: React.FC<Props> = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1220" }}>
      <Sequence durationInFrames={HELLO_DURATION}>
        <HelloWorld />
      </Sequence>
      <Sequence from={HELLO_VOICE_FROM}>
        <Audio src={staticFile("voiceover/opening.wav")} />
      </Sequence>
      <Sequence from={DIAGRAM_FROM} durationInFrames={DIAGRAM_DURATION}>
        <Architecture />
        <Sequence from={AGENT_AT}>
          <Audio src={staticFile("voiceover/02-agent.wav")} />
        </Sequence>
        <Sequence from={DIRECTORY_AT}>
          <Audio src={staticFile("voiceover/03-directory.wav")} />
        </Sequence>
        <Sequence from={SPIRE_AT}>
          <Audio src={staticFile("voiceover/04-spire.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={PREREQ_FROM} durationInFrames={PREREQ_DURATION}>
        <Prerequisites />
        <Sequence from={PREREQ_VOICE_FROM}>
          <Audio src={staticFile("voiceover/05-prerequisites.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={INSTALL_FROM} durationInFrames={INSTALL_DURATION}>
        <Install />
        <Sequence from={INSTALL_VOICE_FROM}>
          <Audio src={staticFile("voiceover/06-install.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={CERT_FROM} durationInFrames={CERT_DURATION}>
        <RootCertificate />
        <Sequence from={CERT_VOICE_FROM}>
          <Audio src={staticFile("voiceover/07-root-cert.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SERVER_CONF_FROM} durationInFrames={SERVER_CONF_DURATION}>
        <SpireServerConfig />
        <Sequence from={SERVER_CONF_VOICE_FROM}>
          <Audio src={staticFile("voiceover/08-server-conf.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={AGENT_CONF_FROM} durationInFrames={AGENT_CONF_DURATION}>
        <SpireAgentConfig />
        <Sequence from={AGENT_CONF_VOICE_FROM}>
          <Audio src={staticFile("voiceover/09-agent-cert.wav")} />
        </Sequence>
        <Sequence from={AGENT_CONF_ATTESTOR_AT}>
          <Audio src={staticFile("voiceover/09-agent-attestor.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={START_SERVER_FROM} durationInFrames={START_SERVER_DURATION}>
        <StartServer />
        <Sequence from={START_SERVER_VOICE_FROM}>
          <Audio src={staticFile("voiceover/10-start-server.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={START_AGENT_FROM} durationInFrames={START_AGENT_DURATION}>
        <StartAgent />
        <Sequence from={START_AGENT_VOICE_FROM}>
          <Audio src={staticFile("voiceover/11-start-agent.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SLIM_ENV_FROM} durationInFrames={SLIM_ENV_DURATION}>
        <SlimEnv />
        <Sequence from={SLIM_ENV_VOICE_FROM}>
          <Audio src={staticFile("voiceover/12-slim-env.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SLIM_NODE_FROM} durationInFrames={SLIM_NODE_DURATION}>
        <SlimNode />
        <Sequence from={SLIM_NODE_VOICE_FROM}>
          <Audio src={staticFile("voiceover/12b-slim-node.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={REGISTER_FROM} durationInFrames={REGISTER_DURATION}>
        <RegisterWeather />
        <Sequence from={REGISTER_VOICE_FROM}>
          <Audio src={staticFile("voiceover/13-register-weather.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={DELEGATE_FROM} durationInFrames={DELEGATE_DURATION}>
        <DelegateWeather />
        <Sequence from={DELEGATE_VOICE_FROM}>
          <Audio src={staticFile("voiceover/14-delegate.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={ENTRY_FROM} durationInFrames={ENTRY_DURATION}>
        <SpireEntry />
        <Sequence from={ENTRY_VOICE_FROM}>
          <Audio src={staticFile("voiceover/15-entry-intro.wav")} />
        </Sequence>
        <Sequence from={ENTRY_COMMAND_AT}>
          <Audio src={staticFile("voiceover/15-entry-command.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SERVER_CA_FROM} durationInFrames={SERVER_CA_DURATION}>
        <ServerCa />
        <Sequence from={SERVER_CA_VOICE_FROM}>
          <Audio src={staticFile("voiceover/16-server-ca-script.wav")} />
        </Sequence>
        <Sequence from={SERVER_CA_NOTE_AT}>
          <Audio src={staticFile("voiceover/16-spiffe-helper.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={DIR_CONF_FROM} durationInFrames={DIR_CONF_DURATION}>
        <DirConfig />
        <Sequence from={DIR_CONF_VOICE_FROM}>
          <Audio src={staticFile("voiceover/17-dir-config.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={DIR_DAEMON_FROM} durationInFrames={DIR_DAEMON_DURATION}>
        <StartDirectory />
        <Sequence from={DIR_DAEMON_VOICE_FROM}>
          <Audio src={staticFile("voiceover/18-dir-daemon.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={RECORD_FROM} durationInFrames={RECORD_DURATION}>
        <WeatherRecord />
        <Sequence from={RECORD_VOICE_FROM}>
          <Audio src={staticFile("voiceover/19-record.wav")} />
        </Sequence>
        <Sequence from={RECORD_NOTE_AT}>
          <Audio src={staticFile("voiceover/19-record-note.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={PUSH_FROM} durationInFrames={PUSH_DURATION}>
        <PushRecord />
        <Sequence from={PUSH_VOICE_FROM}>
          <Audio src={staticFile("voiceover/20-push.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SETUP_FROM} durationInFrames={SETUP_DURATION}>
        <Architecture settled />
        <Sequence from={SETUP_VOICE_FROM}>
          <Audio src={staticFile("voiceover/21-setup-complete.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={FETCH_FROM} durationInFrames={FETCH_DURATION}>
        <FetchSvid />
        <Sequence from={FETCH_VOICE_FROM}>
          <Audio src={staticFile("voiceover/22-fetch-svid.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={CLAIM_FROM} durationInFrames={CLAIM_DURATION}>
        <IdentityClaim />
        <Sequence from={CLAIM_VOICE_FROM}>
          <Audio src={staticFile("voiceover/23-identity-claim.wav")} />
        </Sequence>
        <Sequence from={CLAIM_NOTE_AT}>
          <Audio src={staticFile("voiceover/23-identity-claim-note.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={PROD_FROM} durationInFrames={PROD_DURATION}>
        <Architecture settled claimArrow />
        <Sequence from={PROD_VOICE_FROM}>
          <Audio src={staticFile("voiceover/24-production.wav")} />
        </Sequence>
        <Sequence from={PROD_KEY_AT}>
          <Audio src={staticFile("voiceover/24-production-key.wav")} />
        </Sequence>
        <Sequence from={PROD_ARROW_AT}>
          <Audio src={staticFile("voiceover/24-production-claim.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={STATUS_FROM} durationInFrames={STATUS_DURATION}>
        <IdentityStatus />
        <Sequence from={STATUS_VOICE_FROM}>
          <Audio src={staticFile("voiceover/25-identity-status.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={DONE_FROM} durationInFrames={DONE_DURATION}>
        <Architecture settled verified />
        <Sequence from={DONE_VOICE_FROM}>
          <Audio src={staticFile("voiceover/26-verified.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SEARCH_FROM} durationInFrames={SEARCH_DURATION}>
        <IdentitySearch />
        <Sequence from={SEARCH_VOICE_FROM}>
          <Audio src={staticFile("voiceover/27-identity-search.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={POLICY_FROM} durationInFrames={POLICY_DURATION}>
        <VerifiedPolicy />
        <Sequence from={POLICY_VOICE_FROM}>
          <Audio src={staticFile("voiceover/28-verified-policy.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={PULL_FROM} durationInFrames={PULL_DURATION}>
        <PullRecord />
        <Sequence from={PULL_VOICE_FROM}>
          <Audio src={staticFile("voiceover/29-pull-record.wav")} />
        </Sequence>
        <Sequence from={PULL_NAME_FROM}>
          <Audio src={staticFile("voiceover/29-pull-name.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={CALL_FROM} durationInFrames={CALL_DURATION}>
        <CallAgent />
        <Sequence from={CALL_VOICE_FROM}>
          <Audio src={staticFile("voiceover/30-delegate-named.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={OUTRO_FROM} durationInFrames={OUTRO_DURATION}>
        <Outro />
        <Sequence from={OUTRO_VOICE_FROM}>
          <Audio src={staticFile("voiceover/31-outro.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={LIMIT_FROM} durationInFrames={LIMIT_DURATION}>
        <Limitations />
        <Sequence from={LIMIT_VOICE_FROM}>
          <Audio src={staticFile("voiceover/32-limit-agent.wav")} />
        </Sequence>
        <Sequence from={LIMIT_NOW_FROM}>
          <Audio src={staticFile("voiceover/32-limit-now.wav")} />
        </Sequence>
        <Sequence from={LIMIT_AUTO_FROM}>
          <Audio src={staticFile("voiceover/32-limit-auto.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={SOLUTIONS_FROM} durationInFrames={SOLUTIONS_DURATION}>
        <Solutions />
        <Sequence from={SOLUTIONS_VOICE_FROM}>
          <Audio src={staticFile("voiceover/33-solutions-two.wav")} />
        </Sequence>
        <Sequence from={SOLUTIONS_SIDECAR_FROM}>
          <Audio src={staticFile("voiceover/33-solutions-sidecar.wav")} />
        </Sequence>
        <Sequence from={SOLUTIONS_MTLS_FROM}>
          <Audio src={staticFile("voiceover/33-solutions-mtls.wav")} />
        </Sequence>
        <Sequence from={SOLUTIONS_DISCUSS_FROM}>
          <Audio src={staticFile("voiceover/33-solutions-discuss.wav")} />
        </Sequence>
      </Sequence>
      <Sequence from={CLOSE_FROM} durationInFrames={CLOSE_DURATION}>
        <HelloWorld duration={CLOSE_DURATION} />
        <Sequence from={CLOSE_VOICE_FROM}>
          <Audio src={staticFile("voiceover/34-close.wav")} />
        </Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  return <Architecture settled verified failedAt={OUTRO_FAILED_AT} />;
};

const HelloWorld: React.FC<{ duration?: number }> = ({
  duration = HELLO_DURATION,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const opacity = interpolate(
    frame,
    [0, 12, duration - 16, duration - 1],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const translateY = interpolate(enter, [0, 1], [28, 0]);
  const line = interpolate(frame, [16, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0b1220",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: "#f8fafc",
            fontSize: 96,
            fontWeight: 700,
            letterSpacing: -2,
          }}
        >
          Directory: Identity
        </div>
        <div
          style={{
            margin: "28px auto 0",
            height: 6,
            width: 460,
            borderRadius: 999,
            backgroundColor: "#38bdf8",
            transform: `scaleX(${line})`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
