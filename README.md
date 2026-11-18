# Local SPIRE, SLIM, and Directory lab

This is a local lab for one machine. It stands up one SPIRE server and one
agent, two SLIM nodes that authenticate to each other with SPIFFE, and two
Directory daemons. Directory A then stores a record whose owner and identity
are Directory B's SPIFFE ID, signed with B's X.509-SVID.

One SPIRE trust domain, `example.org`, issues every ID. That is the local
stand-in for the production layout, where each cluster has its own SPIRE
server and the servers exchange bundles. Here both directories trust the
same CA, so A can check a certificate that SPIRE issued for B.

## What talks to what

SLIM and Directory are separate processes.

- The two SLIM nodes dial each other. West connects to east with
  `connection_type: peer`, and each side presents the X.509-SVID SPIRE issued
  for that binary. That is the SPIFFE-authenticated link.
- The two Directory daemons exchange records with `dirctl sync` over their
  gRPC API on localhost. Directory has no SLIM client, so there is no command
  that sends a Directory RPC through SLIM.
- Directory B's SPIFFE ID is `spiffe://example.org/dir-b`. The local daemon
  listens without SPIFFE authentication. The ID is the subject of the claims
  on the record, and the private key comes from an SVID fetched from the
  agent.

Run every command from this directory unless a step says otherwise. The SPIRE
commands run from `spire/`, because its sample config uses relative paths.

## 0. Tools

You need Go, `dirctl`, and the `slim` binary on `PATH`.

```bash
go version
dirctl version
command -v slim
```

`dirctl` comes from the Directory repository. `slim` is the data-plane
binary from [agntcy/slim](https://github.com/agntcy/slim) (`cargo install agntcy-slim`
builds it). Run both on the host. A Dockerized SLIM node on Docker Desktop
cannot see the host SPIRE socket at `/tmp/spire-agent/public/api.sock`.

## 1. SPIRE server and agent

SPIFFE publishes no macOS binaries. The [Linux and macOS quickstart](https://spiffe.io/docs/latest/try/getting-started-linux-macos-x/)
builds SPIRE 1.16.0 from source. This matches that quickstart, plus one
change to the agent so it can tell the lab binaries apart by path.

```bash
git clone --single-branch --branch v1.16.0 https://github.com/spiffe/spire.git
cd spire
go build -o bin/spire-server ./cmd/spire-server
go build -o bin/spire-agent ./cmd/spire-agent
```

Edit `conf/agent/agent.conf`. Replace the empty Unix attestor with:

```hcl
WorkloadAttestor "unix" {
  plugin_data {
    discover_workload_path = true
    workload_size_limit = -1
  }
}
```

`discover_workload_path` adds a `unix:path:` selector. `workload_size_limit = -1`
skips hashing the binary. The agent and the workloads must run as the same
user, so the agent is allowed to read the process path. If path discovery
fails, every later `entry create` still succeeds and every fetch fails.

Start the server from `spire/`:

```bash
bin/spire-server run -config conf/server/server.conf
```

In a second terminal, still in `spire/`:

```bash
bin/spire-server healthcheck
TOKEN=$(bin/spire-server token generate -spiffeID spiffe://example.org/myagent | awk '/Token:/ {print $2}')
bin/spire-agent run -config conf/agent/agent.conf -joinToken "$TOKEN"
```

In a third terminal, from `spire/`:

```bash
bin/spire-agent healthcheck
```

`Server is healthy.` and `Agent is healthy.` are the checks for this step.
Leave the server and the agent running.

Export the trust bundle. Directory's reconciler reads this file on every
identity pass. From this lab directory, not from `spire/`:

```bash
mkdir -p pki
./spire/bin/spire-server bundle show -format pem > pki/example.org.pem
```

## 2. Two SLIM nodes, each with its own SVID

SLIM's X.509 source uses the default SVID returned for the calling process.
`target_spiffe_id` selects a JWT, not that certificate. If both nodes were
the same binary run as the same user, both would match the same registration
and could present the same certificate. Each node is therefore a separate
copy of the binary, and its registration matches only that path.

```bash
mkdir -p bin
cp "$(command -v slim)" bin/slim-east
cp "$(command -v slim)" bin/slim-west
cp ./spire/bin/spire-agent bin/fetch-dir-b
chmod +x bin/slim-east bin/slim-west bin/fetch-dir-b
./scripts/register-entries.sh
```

`register-entries.sh` creates three entries under `spiffe://example.org/myagent`:

| SPIFFE ID | Binary | DNS SAN |
| --- | --- | --- |
| `spiffe://example.org/slim-east` | `bin/slim-east` | `slim-east.example.org` |
| `spiffe://example.org/slim-west` | `bin/slim-west` | `slim-west.example.org` |
| `spiffe://example.org/dir-b` | `bin/fetch-dir-b` | none |

The DNS name is what west checks in east's certificate. The connection is to
`127.0.0.1`, so west sets `server_name: slim-east.example.org`.

Start east, then west, from this directory:

```bash
./bin/slim-east --config config/slim-east.yaml
./bin/slim-west --config config/slim-west.yaml
```

West logs a connection to `127.0.0.1:46357`. East accepts it because west's
certificate chains to `example.org`, which is the only trust domain in
`client_ca`. Confirm the IDs the agent actually issued:

```bash
./spire/bin/spire-agent api fetch x509 -spiffeID spiffe://example.org/slim-east
./spire/bin/spire-agent api fetch x509 -spiffeID spiffe://example.org/slim-west
```

Those two commands call the Workload API as `spire-agent`, which is not an
authorized path for those IDs, so they fail. That is expected. The slim
processes are the callers that match. A failed fetch from the agent CLI
means the path selectors are doing their job.

## 3. Two Directory daemons

Generate a full daemon config from the `dirctl` you have installed, then move
B off A's ports and point both reconcilers at the bundle from step 1.

```bash
mkdir -p config data/dir-a data/dir-b
dirctl daemon config init --data-dir data/dir-a --output config/dir-a.yaml
dirctl daemon config init --data-dir data/dir-b --output config/dir-b.yaml
python3 scripts/configure-dirs.py
```

The script leaves A on the defaults and sets B as follows.

| | Directory A | Directory B |
| --- | --- | --- |
| gRPC | `localhost:8888` | `localhost:8898` |
| HTTP gateway | `:8889` | `:8901` |
| DHT | `tcp/8999` | `tcp/8997` |
| OCI | `localhost:5555` | `localhost:5556` |
| Data | `data/dir-a` | `data/dir-b` |

Both configs enable the identity reconciler and set `spiffe_trust_bundles`
for `example.org` to `pki/example.org.pem`.

Start them in two terminals:

```bash
dirctl daemon start --data-dir data/dir-a --config config/dir-a.yaml
dirctl daemon start --data-dir data/dir-b --config config/dir-b.yaml
```

Give each client an explicit address. The daemons accept local connections
without SPIFFE (`--auth-mode insecure`).

```bash
dirctl daemon status --data-dir data/dir-a
dirctl daemon status --data-dir data/dir-b
dirctl --server-addr localhost:8888 --auth-mode insecure search --limit 1
dirctl --server-addr localhost:8898 --auth-mode insecure search --limit 1
```

To copy a record from A to B once one exists:

```bash
dirctl --server-addr localhost:8898 --auth-mode insecure \
  sync create http://127.0.0.1:8888 --cids "$CID"
dirctl --server-addr localhost:8898 --auth-mode insecure sync list
```

That sync is gRPC from B's daemon to A's gRPC address. It does not pass
through either SLIM node.

## 4. On A, a record owned by B and identified as B

Fetch B's leaf certificate and key. `bin/fetch-dir-b` is the only binary
registered for `spiffe://example.org/dir-b`.

```bash
mkdir -p svids/dir-b
./bin/fetch-dir-b api fetch x509 \
  -spiffeID spiffe://example.org/dir-b \
  -write svids/dir-b
```

SPIRE writes `svids/dir-b/svid.0.pem` and `svids/dir-b/svid.0.key`. The claim
carries the leaf only. If `svid.0.pem` contains more than one certificate,
keep the first block:

```bash
awk 'BEGIN {n=0} /-----BEGIN CERTIFICATE-----/ {n++} n==1 {print} /-----END CERTIFICATE-----/ && n==1 {exit}' \
  svids/dir-b/svid.0.pem > svids/dir-b/leaf.pem
```

`records/directory-b.json` declares both roles as that same SPIFFE ID. The
annotations are covered by the CID, so they have to be in the record before
the push.

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure validate records/directory-b.json
CID=$(dirctl --server-addr localhost:8888 --auth-mode insecure push records/directory-b.json --output raw)
echo "$CID"
```

Sign both claims with B's SVID. `--cert` is required for a `spiffe://`
subject and is refused for any other scheme.

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure identity claim \
  --record "$CID" --role owner \
  --key svids/dir-b/svid.0.key --cert svids/dir-b/leaf.pem

dirctl --server-addr localhost:8888 --auth-mode insecure identity claim \
  --record "$CID" --role identity \
  --key svids/dir-b/svid.0.key --cert svids/dir-b/leaf.pem
```

The daemon stores the claims unverified. Its identity task runs once a
minute, checks the leaf against `pki/example.org.pem`, and checks that the
certificate's SPIFFE ID is `spiffe://example.org/dir-b`.

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure identity status "$CID" -o json
```

Immediately after the claim this prints `no result`. A minute later each
role is `verified` or `failed`. A failure here is almost always the bundle
path or a certificate that is not the leaf.

Search on A:

```bash
dirctl --server-addr localhost:8888 --auth-mode insecure search \
  --identity 'spiffe://example.org/dir-b' --identity-verified
dirctl --server-addr localhost:8888 --auth-mode insecure search \
  --owner 'spiffe://example.org/dir-b' --owner-verified
```

## Stop

```bash
dirctl daemon stop --data-dir data/dir-a
dirctl daemon stop --data-dir data/dir-b
```

Stop the two `slim-*` processes, the SPIRE agent, and the SPIRE server with
Ctrl-C in their terminals.
