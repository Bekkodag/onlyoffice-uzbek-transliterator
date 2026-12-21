#!/usr/bin/env bash
# Plaginni dist/uz-transliterator.plugin fayliga yig'adi (zip arxiv, .plugin kengaytmali).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(node -p "require('$ROOT/plugin/config.json').version")"
mkdir -p "$ROOT/dist"
OUT="$ROOT/dist/uz-transliterator.plugin"
rm -f "$OUT"
( cd "$ROOT/plugin" && zip -qr -X "$OUT" . -x '.*' -x '__MACOSX/*' )
cp "$OUT" "$ROOT/dist/uz-transliterator-$VERSION.plugin"
echo "Tayyor: $OUT (v$VERSION)"
