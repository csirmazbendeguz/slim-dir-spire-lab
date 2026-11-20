#!/usr/bin/env python3
"""Print the active SPIRE server CA from the datastore journal.

The certificate is the DER value SPIRE stores in ca_journals.data, not the
upstream root in the bundles table. The latest journal row is the CA minted
by the running server.
"""

import argparse
import base64
import sqlite3
import sys
from pathlib import Path
from urllib.parse import quote

ACTIVE = 3


def read_varint(buf, index):
    value = 0
    shift = 0
    while True:
        if index >= len(buf):
            raise ValueError("truncated varint")
        byte = buf[index]
        index += 1
        value |= (byte & 0x7F) << shift
        if byte & 0x80 == 0:
            return value, index
        shift += 7
        if shift > 63:
            raise ValueError("varint too long")


def iter_fields(buf):
    index = 0
    while index < len(buf):
        key, index = read_varint(buf, index)
        field, wire = key >> 3, key & 7
        if wire == 0:
            value, index = read_varint(buf, index)
        elif wire == 2:
            length, index = read_varint(buf, index)
            end = index + length
            if end > len(buf):
                raise ValueError("truncated length-delimited field")
            value = buf[index:end]
            index = end
        else:
            raise ValueError(f"unsupported wire type {wire}")
        yield field, value


def active_certificate(journal, authority_id):
    matches = []
    for field, value in iter_fields(journal):
        if field != 1 or not isinstance(value, bytes):
            continue
        certificate = None
        status = None
        entry_authority_id = None
        for inner, inner_value in iter_fields(value):
            if inner == 3 and isinstance(inner_value, bytes):
                certificate = inner_value
            elif inner == 5 and isinstance(inner_value, int):
                status = inner_value
            elif inner == 6 and isinstance(inner_value, bytes):
                entry_authority_id = inner_value.decode()
        if status == ACTIVE and certificate and entry_authority_id == authority_id:
            matches.append(certificate)
    if len(matches) != 1:
        raise ValueError(f"expected one active server CA, found {len(matches)}")
    return matches[0]


def pem(der):
    body = base64.encodebytes(der).decode()
    return f"-----BEGIN CERTIFICATE-----\n{body}-----END CERTIFICATE-----\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "datastore",
        nargs="?",
        default=".data/datastore.sqlite3",
        help="SPIRE server datastore (default: .data/datastore.sqlite3)",
    )
    args = parser.parse_args()
    path = Path(args.datastore)
    if not path.is_file():
        sys.exit(f"datastore not found: {path}")

    uri = "file:" + quote(str(path.resolve()), safe="/:") + "?mode=ro"
    with sqlite3.connect(uri, uri=True) as connection:
        row = connection.execute(
            """
            SELECT data, active_x509_authority_id
            FROM ca_journals
            ORDER BY updated_at DESC, id DESC
            LIMIT 1
            """
        ).fetchone()
    if row is None or not row[1]:
        sys.exit("ca_journals has no active server CA")

    try:
        certificate = active_certificate(row[0], row[1])
    except ValueError as exc:
        sys.exit(str(exc))
    sys.stdout.write(pem(certificate))


if __name__ == "__main__":
    main()
