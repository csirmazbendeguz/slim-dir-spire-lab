const frames = (seconds: number) => Math.ceil(seconds * 30);
const GAP = 14;

export const HELLO_VOICE_FROM = 12;
export const HELLO_DURATION = HELLO_VOICE_FROM + frames(4.725) + 24;

export const AGENT_AT = 0;
export const DIRECTORY_AT = AGENT_AT + frames(2.225) + GAP;
export const SPIRE_AT = DIRECTORY_AT + frames(3.425) + GAP;

export const DIAGRAM_FROM = HELLO_DURATION;
export const DIAGRAM_DURATION = SPIRE_AT + frames(4.375) + 30;
export const TOTAL_FRAMES = DIAGRAM_FROM + DIAGRAM_DURATION;
