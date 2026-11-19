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
import {
  AGENT_AT,
  DIAGRAM_DURATION,
  DIAGRAM_FROM,
  DIRECTORY_AT,
  HELLO_DURATION,
  HELLO_VOICE_FROM,
  SPIRE_AT,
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
    </AbsoluteFill>
  );
};

const HelloWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const opacity = interpolate(
    frame,
    [0, 12, HELLO_DURATION - 16, HELLO_DURATION - 1],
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
