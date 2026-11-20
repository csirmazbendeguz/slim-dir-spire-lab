const frames = (seconds: number) => Math.ceil(seconds * 30);
const GAP = 14;

export const HELLO_VOICE_FROM = 12;
export const HELLO_DURATION = HELLO_VOICE_FROM + frames(4.725) + 24;

export const AGENT_AT = 0;
export const DIRECTORY_AT = AGENT_AT + frames(2.225) + GAP;
export const SPIRE_AT = DIRECTORY_AT + frames(3.425) + GAP;

export const DIAGRAM_FROM = HELLO_DURATION;
export const DIAGRAM_DURATION = SPIRE_AT + frames(4.375) + 30;

export const PREREQ_FROM = DIAGRAM_FROM + DIAGRAM_DURATION;
export const PREREQ_VOICE_FROM = 6;
export const PREREQ_DURATION = PREREQ_VOICE_FROM + frames(4.425) + 24;

export const INSTALL_FROM = PREREQ_FROM + PREREQ_DURATION;
export const INSTALL_VOICE_FROM = 6;
export const INSTALL_DURATION = INSTALL_VOICE_FROM + frames(15.125) + 24;

export const CERT_FROM = INSTALL_FROM + INSTALL_DURATION;
export const CERT_VOICE_FROM = 6;
export const CERT_DURATION = CERT_VOICE_FROM + frames(7.3) + 24;

export const SERVER_CONF_FROM = CERT_FROM + CERT_DURATION;
export const SERVER_CONF_VOICE_FROM = 6;
export const SERVER_CONF_DURATION = SERVER_CONF_VOICE_FROM + frames(4.475) + 24;

export const AGENT_CONF_FROM = SERVER_CONF_FROM + SERVER_CONF_DURATION;
export const AGENT_CONF_VOICE_FROM = 6;
export const AGENT_CONF_ATTESTOR_AT = AGENT_CONF_VOICE_FROM + frames(4.125) + GAP;
export const AGENT_CONF_DURATION = AGENT_CONF_ATTESTOR_AT + frames(6.8) + 24 + frames(3);

export const START_SERVER_FROM = AGENT_CONF_FROM + AGENT_CONF_DURATION;
export const START_SERVER_VOICE_FROM = 6;
export const START_SERVER_DURATION = frames(6);

export const START_AGENT_FROM = START_SERVER_FROM + START_SERVER_DURATION;
export const START_AGENT_VOICE_FROM = 6;
export const START_AGENT_DURATION = frames(11);

export const SLIM_ENV_FROM = START_AGENT_FROM + START_AGENT_DURATION;
export const SLIM_ENV_VOICE_FROM = 6;
export const SLIM_ENV_DURATION = SLIM_ENV_VOICE_FROM + frames(9.425) + 24 + frames(5);

export const REGISTER_FROM = SLIM_ENV_FROM + SLIM_ENV_DURATION;
export const REGISTER_VOICE_FROM = 6;
export const REGISTER_TOOL_AT = REGISTER_VOICE_FROM + frames(0.94);
export const REGISTER_DURATION = REGISTER_VOICE_FROM + frames(3.6) + 24 + frames(8);

export const DELEGATE_FROM = REGISTER_FROM + REGISTER_DURATION;
export const DELEGATE_VOICE_FROM = 6;
export const DELEGATE_DURATION = DELEGATE_VOICE_FROM + frames(4.925) + 24 + frames(4);

export const ENTRY_FROM = DELEGATE_FROM + DELEGATE_DURATION;
export const ENTRY_VOICE_FROM = 6;
export const ENTRY_COMMAND_AT = ENTRY_VOICE_FROM + frames(3.7) + GAP;
export const ENTRY_ID_AT = ENTRY_COMMAND_AT + frames(2.688);
export const ENTRY_PATH_AT = ENTRY_COMMAND_AT + frames(4.412);
export const ENTRY_DURATION = ENTRY_COMMAND_AT + frames(6.025) + 24 + frames(5);

export const SERVER_CA_FROM = ENTRY_FROM + ENTRY_DURATION;
export const SERVER_CA_VOICE_FROM = 6;
export const SERVER_CA_NOTE_AT = SERVER_CA_VOICE_FROM + frames(8.125) + GAP;
export const SERVER_CA_DURATION = SERVER_CA_NOTE_AT + frames(5.425) + 24 + frames(5);

export const DIR_CONF_FROM = SERVER_CA_FROM + SERVER_CA_DURATION;
export const DIR_CONF_VOICE_FROM = 6;
export const DIR_CONF_DURATION = DIR_CONF_VOICE_FROM + frames(4.2) + 24 + frames(5);

export const DIR_DAEMON_FROM = DIR_CONF_FROM + DIR_CONF_DURATION;
export const DIR_DAEMON_VOICE_FROM = 6;
export const DIR_DAEMON_DURATION = DIR_DAEMON_VOICE_FROM + frames(2.15) + 24 + frames(5);

export const RECORD_FROM = DIR_DAEMON_FROM + DIR_DAEMON_DURATION;
export const RECORD_VOICE_FROM = 6;
export const RECORD_NOTE_AT = RECORD_VOICE_FROM + frames(2.375) + GAP;
export const RECORD_DURATION = RECORD_NOTE_AT + frames(7.2) + 24 + frames(4);

export const PUSH_FROM = RECORD_FROM + RECORD_DURATION;
export const PUSH_VOICE_FROM = 6;
export const PUSH_DURATION = PUSH_VOICE_FROM + frames(1.825) + 24 + frames(7);

export const SETUP_FROM = PUSH_FROM + PUSH_DURATION;
export const SETUP_VOICE_FROM = 6;
export const SETUP_DURATION = SETUP_VOICE_FROM + frames(8.1) + 24 + frames(3);

export const FETCH_FROM = SETUP_FROM + SETUP_DURATION;
export const FETCH_VOICE_FROM = 6;
export const FETCH_DURATION = FETCH_VOICE_FROM + frames(11.25) + 24 + frames(3);

export const CLAIM_FROM = FETCH_FROM + FETCH_DURATION;
export const CLAIM_VOICE_FROM = 6;
export const CLAIM_NOTE_AT = CLAIM_VOICE_FROM + frames(5.05) + GAP;
export const CLAIM_DURATION = CLAIM_NOTE_AT + frames(3.725) + 24 + frames(5);

export const PROD_FROM = CLAIM_FROM + CLAIM_DURATION;
export const PROD_VOICE_FROM = 6;
export const PROD_KEY_AT = PROD_VOICE_FROM + frames(5.375) + GAP;
export const PROD_ARROW_AT = PROD_KEY_AT + frames(5.45) + GAP;
export const PROD_DURATION = PROD_ARROW_AT + frames(4.875) + 24 + frames(4);

export const STATUS_FROM = PROD_FROM + PROD_DURATION;
export const STATUS_VOICE_FROM = 6;
export const STATUS_DURATION = STATUS_VOICE_FROM + frames(7.3) + 24 + frames(4);

export const TOTAL_FRAMES = STATUS_FROM + STATUS_DURATION;
