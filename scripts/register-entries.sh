#!/bin/bash
# Register one SPIFFE ID per binary. Each process matches only its own path,
# so the SPIRE agent hands it a single X.509-SVID.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SERVER="$ROOT/spire/bin/spire-server"
PARENT="spiffe://example.org/myagent"

if [[ ! -x "$SERVER" ]]; then
  echo "spire-server is not at $SERVER. Build SPIRE first." >&2
  exit 1
fi

for bin in slim-east slim-west fetch-dir-b; do
  if [[ ! -x "$ROOT/bin/$bin" ]]; then
    echo "missing $ROOT/bin/$bin. Copy the binaries first." >&2
    exit 1
  fi
done

create() {
  local id="$1"
  local bin="$2"
  shift 2
  "$SERVER" entry create \
    -parentID "$PARENT" \
    -spiffeID "$id" \
    -selector "unix:path:$ROOT/bin/$bin" \
    "$@"
}

create spiffe://example.org/slim-east slim-east -dns slim-east.example.org
create spiffe://example.org/slim-west slim-west -dns slim-west.example.org
create spiffe://example.org/dir-b fetch-dir-b
