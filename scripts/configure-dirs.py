#!/usr/bin/env python3
"""Point two dirctl daemon configs at distinct ports and the local SPIRE bundle.

Run after `dirctl daemon config init` has written config/dir-a.yaml and
config/dir-b.yaml. Directory A keeps the default gRPC port. Directory B is
moved off every port A already binds.
"""

from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
BUNDLE = ROOT / "pki" / "example.org.pem"
IDENTITY_TIMEOUT = "    record_timeout: 1m\n"
BUNDLE_BLOCK = (
    "    spiffe_trust_bundles:\n"
    "      - trust_domain: example.org\n"
    f"        bundle_file: {BUNDLE}\n"
)

DIR_B_REPLACEMENTS = (
    ('listen_address: "localhost:8888"', 'listen_address: "localhost:8898"'),
    ('listen_address: "/ip4/0.0.0.0/tcp/8999"', 'listen_address: "/ip4/0.0.0.0/tcp/8997"'),
    ('registry_address: "localhost:5555"', 'registry_address: "localhost:5556"'),
    ('listen_address: ":8889"', 'listen_address: ":8901"'),
    ('public_url: "http://localhost:8889"', 'public_url: "http://localhost:8901"'),
)


def add_bundle(text: str, path: Path) -> str:
    if "spiffe_trust_bundles:" in text:
        return text
    if text.count(IDENTITY_TIMEOUT) != 1:
        sys.exit(f"{path}: expected one identity record_timeout of 1m")
    return text.replace(IDENTITY_TIMEOUT, IDENTITY_TIMEOUT + BUNDLE_BLOCK, 1)


def patch(path: Path, replacements: tuple[tuple[str, str], ...]) -> None:
    text = path.read_text()
    for old, new in replacements:
        if old not in text:
            sys.exit(f"{path}: did not find {old}")
        text = text.replace(old, new)
    path.write_text(add_bundle(text, path))
    print(f"updated {path}")


def main() -> None:
    patch(ROOT / "config" / "dir-a.yaml", ())
    patch(ROOT / "config" / "dir-b.yaml", DIR_B_REPLACEMENTS)


if __name__ == "__main__":
    main()
