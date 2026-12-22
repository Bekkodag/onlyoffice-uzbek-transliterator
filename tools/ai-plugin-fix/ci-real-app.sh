#!/usr/bin/env bash
# GitHub Actions uchun: skriptni haqiqiy o'rnatilgan ONLYOFFICE bilan sinaydi.
#   bash ci-real-app.sh bash|pwsh|powershell
# APP_PLUGIN muhit o'zgaruvchisi: ilova ichidagi AI plagin papkasi.
# Oddiy foydalanuvchiga kerak emas.
set -euo pipefail

IMPL="${1:?bash|pwsh|powershell}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
GUID='{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}'
: "${APP_PLUGIN:?APP_PLUGIN berilmagan}"

win() { if command -v cygpath >/dev/null; then cygpath -w "$1"; else printf '%s' "$1"; fi; }

# Skriptni tanlangan variantda ishga tushiradi: fix [--check|--restore] [--dir PAPKA]
run() {
	local mode="$1" dir="${2:-}" args=()
	if [ "$IMPL" = bash ]; then
		[ "$mode" = fix ] || args+=("--$mode")
		[ -z "$dir" ] || args+=(--dir "$dir")
		bash "$HERE/fix-ai-plugin.sh" ${args[@]+"${args[@]}"}
	else
		[ "$mode" = check ] && args+=(-Check)
		[ "$mode" = restore ] && args+=(-Restore)
		[ -z "$dir" ] || args+=(-Dir "$(win "$dir")")
		"$IMPL" -NoProfile -ExecutionPolicy Bypass -File "$(win "$HERE/fix-ai-plugin.ps1")" ${args[@]+"${args[@]}"}
	fi
}

expect() { # kutilgan_kod tavsif -- buyruq...
	local want="$1" what="$2"; shift 3
	local rc=0
	"$@" || rc=$?
	if [ "$rc" != "$want" ]; then echo "::error::$IMPL: $what — kutilgan $want, chiqdi $rc"; exit 1; fi
	echo "OK ($IMPL): $what"
}

sums() { (cd "$1" && find . -type f -print0 | sort -z | xargs -0 cksum); }

# Plaginlar menejeri yangilagan nusxa turadigan foydalanuvchi papkasi
case "$(uname -s)" in
	Darwin)   USER_BASE="$HOME/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data/addon/sdkjs-plugins" ;;
	MINGW*|MSYS*|CYGWIN*) USER_BASE="$(cygpath -u "$LOCALAPPDATA")/ONLYOFFICE/DesktopEditors/data/sdkjs-plugins" ;;
	*)        USER_BASE="${XDG_DATA_HOME:-$HOME/.local/share}/onlyoffice/desktopeditors/sdkjs-plugins" ;;
esac
USER_PLUGIN="$USER_BASE/$GUID"
if [ -e "$USER_PLUGIN" ]; then echo "Foydalanuvchi papkasida AI plagin bor ekan:"; grep -o '"version"[^,]*' "$USER_PLUGIN/config.json" || true; fi

echo "== 1. Ilova ichidagi nusxaga tegilmaydi =="
expect 1 "ilova ichidagi papka rad etildi" -- run fix "$APP_PLUGIN"

echo "== 2. Foydalanuvchi papkasidagi nusxa (ilovadagisidan nusxa) =="
rm -rf "$USER_PLUGIN"; mkdir -p "$USER_BASE"
cp -R "$APP_PLUGIN" "$USER_PLUGIN"
before="$(sums "$USER_PLUGIN")"
rc=0; run check || rc=$?
if [ "$rc" = 3 ]; then
	echo "O'rnatilgan versiyaning o'zida xato bor: haqiqiy kodda tuzatamiz va qaytaramiz."
	expect 0 "haqiqiy kod tuzatildi" -- run fix
	expect 0 "tuzatilgandan keyin --check" -- run check
	expect 0 "--restore" -- run restore
	[ "$(sums "$USER_PLUGIN")" = "$before" ] || { echo "::error::$IMPL: --restore aynan qaytarmadi"; exit 1; }
elif [ "$rc" = 0 ]; then
	echo "OK ($IMPL): o'rnatilgan versiyada xato yo'q"
	expect 0 "tuzatish hech narsani o'zgartirmaydi" -- run fix
	[ "$(sums "$USER_PLUGIN")" = "$before" ] || { echo "::error::$IMPL: fayllar o'zgarib ketdi"; exit 1; }

	echo "== 3. Xatoli 3.3.1 kodi haqiqiy plagin ichida =="
	mkdir -p "$USER_PLUGIN/scripts/agent/chunks"
	cp "$ROOT/tests/fixtures/ai-plugin-3.3.1-excerpt.js" "$USER_PLUGIN/scripts/agent/chunks/index-test.js"
	before="$(sums "$USER_PLUGIN")"
	expect 3 "xato topildi (--check)" -- run check
	expect 0 "tuzatildi" -- run fix
	grep -q 'for(const m of p.choices.flatMap(' "$USER_PLUGIN/scripts/agent/chunks/index-test.js" || { echo "::error::$IMPL: tuzatish qo'yilmadi"; exit 1; }
	expect 0 "tuzatilgandan keyin --check" -- run check
	expect 0 "--restore" -- run restore
	[ "$(sums "$USER_PLUGIN")" = "$before" ] || { echo "::error::$IMPL: --restore aynan qaytarmadi"; exit 1; }
else
	echo "::error::$IMPL: haqiqiy plaginda --check $rc qaytardi"; exit 1
fi

rm -rf "$USER_PLUGIN"
echo "Hammasi joyida ($IMPL, $(uname -s))."
