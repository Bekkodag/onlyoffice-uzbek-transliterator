#!/usr/bin/env bash
# ONLYOFFICE rasmiy plaginlar katalogi (github.com/ONLYOFFICE/onlyoffice.github.io) uchun
# plagin papkasini tayyorlaydi: dist/marketplace/uztransliterator/
#
# Katalog qoidasi: plaginlar SDK fayllarini o'zida saqlamaydi, balki
# https://onlyoffice.github.io/sdkjs-plugins/v1/ manzilidan ulaydi.
# Shu sababli vendor/ papkasi olib tashlanadi va HTML'dagi yo'llar almashtiriladi.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-uztransliterator}"
OUT="$ROOT/dist/marketplace/$NAME"
CDN="https://onlyoffice.github.io/sdkjs-plugins/v1"

rm -rf "$OUT"
mkdir -p "$OUT"
( cd "$ROOT/plugin" && tar cf - --exclude='./vendor' --exclude='.DS_Store' . ) | ( cd "$OUT" && tar xf - )

for f in "$OUT"/*.html; do
	sed -i.bak \
		-e "s#src=\"vendor/plugins.js\"#src=\"$CDN/plugins.js\"#" \
		-e "s#src=\"vendor/plugins-ui.js\"#src=\"$CDN/plugins-ui.js\"#" \
		-e "s#href=\"vendor/plugins.css\"#href=\"$CDN/plugins.css\"#" \
		"$f"
	rm -f "$f.bak"
done

if grep -rn 'vendor/' "$OUT"/*.html; then
	echo "XATO: HTML'da hali ham vendor/ yo'llari qoldi" >&2
	exit 1
fi

for req in config.json index.html CHANGELOG.md resources/store/icons/icon.svg; do
	[ -e "$OUT/$req" ] || { echo "XATO: $req topilmadi" >&2; exit 1; }
done

echo "Tayyor: $OUT"
echo "Keyingi qadamlar: docs/MARKETPLACE.md"
