# Local SPIRE, SLIM, and Directory lab

One dummy weather agent is registered with [agentbridge](https://github.com/agntcy/shadi)
on a local SLIM node. A question sent over SLIM is answered with
`The weather is sunny.` Directory stores one record for the agent. The
record's owner and identity are `spiffe://example.org/weather`, signed with
the SVID SPIRE issued for that identity. The lab is done when Directory
reports both claims `verified`.

## Video

This repo is also a Remotion project. The blank composition is `src/Composition.tsx`.
Preview it with:

```bash
npm install
npm run dev
```

`npm run dev` opens Remotion Studio. Render later with `npx remotion render`.

## What talks to what

- `shadictl slim start-node` listens on `127.0.0.1:47357`. Start it before
  the agent. `agentbridge register` then subscribes to
  `agntcy/shadi/weather-a2a`, the name in `records/weather.json`.
- `agents/weather` is the agent. agentbridge runs it once per question and
  reads its stdout. `agentbridge delegate` sends the question as the
  `avatar` participant.
- `agents/weather --fetch-svids` asks SPIRE for the SVID
  `spiffe://example.org/weather`. SPIRE checks the caller's executable path
  and returns that SVID because the entry selects `agents/weather`. The SVID
  signs the record. The weather process and the question join SLIM with the
  DIDs in `secrets/member-dids`, derived from `secrets/slim-human-seed`.
- The Directory daemon listens on localhost. `dirctl` uses
  `--auth-mode insecure` for that plaintext listener.

Run every command from this directory.

## 0. Tools

You need `spire-server`, `spire-agent`, `dirctl`, `agentbridge`, `shadictl`,
and OpenSSL. The SPIRE binaries are already built and on `PATH`.

```bash
command -v spire-server
command -v spire-agent
dirctl version
agentbridge --version
shadictl help >/dev/null
```

`dirctl` comes from the Directory repository. `agentbridge` and `shadictl`
come from [agntcy/shadi](https://github.com/agntcy/shadi):

```bash
brew tap agntcy/shadi https://github.com/agntcy/shadi
brew install agntcy/shadi/agentbridge agntcy/shadi/shadictl
```

`shadictl` can also be installed with
`cargo install agntcy-shadi-cli --version 0.2.0`.

## 1. SPIRE server

`config/spire-server.conf` and `config/spire-agent.conf` are the SPIRE 1.16.0
samples. Paths in them are relative to this directory. The server signs with
the sample upstream CA in `certs/dummy_upstream_ca.crt` and
`certs/dummy_upstream_ca.key`. The agent trusts that same certificate.

Start the server:

```bash
spire-server run -config config/spire-server.conf
```

In a second terminal:

```bash
spire-server healthcheck
```

`Server is healthy.` is the check for this step. Leave the server running.

## 2. SPIRE agent

`discover_workload_path` adds a `unix:path:` selector. `workload_size_limit = -1`
skips hashing the binary. The agent and the workloads must run as the same
user, so the agent is allowed to read the process path. If path discovery
fails, every later `entry create` still succeeds and every fetch fails.

In the second terminal:

```bash
TOKEN=$(spire-server token generate -spiffeID spiffe://example.org/spire-agent | awk '/Token:/ {print $2}')
spire-agent run -config config/spire-agent.conf -joinToken "$TOKEN"
```

In a third terminal:

```bash
spire-agent healthcheck
```

`Agent is healthy.` is the check for this step. Leave the agent running.

## 3. SLIM node, then the weather agent

Build the weather binary. agentbridge runs it, and the SPIRE entry in the next
section selects this file.

```bash
go build -o agents/weather ./cmd/weather
```

The node certificates are in `secrets/shadi-slim-mtls`. The human seed is
`secrets/slim-human-seed`, and `secrets/member-dids` is the weather and
avatar allow-list. Each SLIM terminal needs these variables. `shadictl`
reads the certificates from `$SHADI_TMP_DIR/shadi-slim-mtls`.

```bash
export SHADI_TMP_DIR="$PWD/secrets"
export SLIM_ENDPOINT=127.0.0.1:47357
export SHADI_SLIM_AUTH=did
export SLIM_HUMAN_SEED="$(cat secrets/slim-human-seed)"
export SLIM_MEMBER_DIDS="$(paste -sd, secrets/member-dids)"
```

Start the node. Leave it running.

```bash
shadictl slim start-node
```

In another terminal, export the same variables, then register the weather
agent. It listens on `agntcy/shadi/weather-a2a` and prints `ready`. Leave
it running.

```bash
export SHADI_AGENT_ID=weather
export AGENTBRIDGE_PROFILES_DIR="$PWD/agents"
shadictl --net-block --net-allow "$SLIM_ENDPOINT" --read "$PWD" --write "$SHADI_TMP_DIR" -- \
  agentbridge register --tool weather --slim-endpoint "$SLIM_ENDPOINT"
```

`register --slim-endpoint` has to run inside `shadictl` with `--net-block`.
The sandbox can read this repo and write `secrets/`.

In a third terminal, export the same variables, then ask:

```bash
export SHADI_AGENT_ID=avatar
agentbridge delegate "What's the weather?" \
  --to weather --endpoint "$SLIM_ENDPOINT" --agent-id avatar
```

The reply is `The weather is sunny.`

## 4. SPIRE entry

The running agent is the parent. The entry selects the weather binary. The
agent learns the entry from the server. If the fetch reports that no identity
was issued, run it again.

```bash
spire-server entry create \
  -parentID spiffe://example.org/spire-agent \
  -spiffeID spiffe://example.org/weather \
  -selector "unix:path:$(realpath agents/weather)"
agents/weather --fetch-svids
awk '/-----BEGIN CERTIFICATE-----/{n++} n==1' svids/weather/svid.0.pem > svids/weather/leaf.pem
awk '/-----BEGIN CERTIFICATE-----/{n++} n==2' svids/weather/svid.0.pem > certs/example.org.pem
```

The fetch writes the `spiffe://example.org/weather` SVID to `svids/weather`.
The first certificate in that file is the leaf, written to
`svids/weather/leaf.pem`. The second is the CA that signed it, written to
`certs/example.org.pem`.

## 5. One Directory

`config/dir.yaml` checks identity claims every minute. `spiffe_trust_bundles`
points at `certs/example.org.pem`, the CA written in step 4. That path is
relative to the directory you start the daemon from.

```bash
mkdir -p data/dir
```

The daemon keeps the default ports.

| | Directory |
| --- | --- |
| gRPC | `localhost:8888` |
| HTTP gateway | `:8889` |
| DHT | `tcp/8999` |
| OCI | `localhost:5555` |
| Data | `data/dir` |

Start it:

```bash
dirctl daemon start --data-dir data/dir --config config/dir.yaml
```

The daemon accepts local connections without SPIFFE (`--auth-mode insecure`).

```bash
dirctl daemon status --data-dir data/dir
dirctl --server-addr localhost:8888 --auth-mode insecure search --limit 1
```

## 6. One record, then identity verification

The entry from step 4 gives `agents/weather` the SVID `spiffe://example.org/weather`.

| SPIFFE ID | Binary | Signs |
| --- | --- | --- |
| `spiffe://example.org/weather` | `agents/weather` | `records/weather.json` |

The record sets `agntcy.dir/owner` and `agntcy.dir/identity` to
`spiffe://example.org/weather`. `agntcy.lab/slim-name` is
`agntcy/shadi/weather-a2a`, the name the agent is listening on.

Publish the record and sign both claims with `svids/weather/leaf.pem` and
`svids/weather/svid.0.key`. `--cert` is required for a `spiffe://` subject.
The push prints the CID.

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure validate records/weather.json --url https://schema.oasf.outshift.com
CID=$(dirctl --server-addr localhost:8888 --auth-mode insecure push records/weather.json --output raw | awk 'NF {line=$0} END {print line}')
echo "$CID"
dirctl --server-addr localhost:8888 --auth-mode insecure identity claim \
  --record "$CID" --role owner \
  --key svids/weather/svid.0.key --cert svids/weather/leaf.pem
dirctl --server-addr localhost:8888 --auth-mode insecure identity claim \
  --record "$CID" --role identity \
  --key svids/weather/svid.0.key --cert svids/weather/leaf.pem
```

The daemon stores the claims unverified. Its identity task runs once a
minute, checks the leaf against `certs/example.org.pem`, and checks that the
certificate's SPIFFE ID is `spiffe://example.org/weather`. This is the last
step. Substitute the CID printed above:

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure identity status <cid> -o json
```

Immediately after the claim this prints `no result`. A minute later each
role is `verified` or `failed`. A failure here is almost always the bundle
path or a certificate that is not the leaf.

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure search \
  --identity 'spiffe://example.org/weather' --identity-verified
```

## Stop

```bash
dirctl daemon stop --data-dir data/dir
```

Stop the weather registration, the SLIM node, the SPIRE agent, and the SPIRE
server with Ctrl-C in their terminals.
