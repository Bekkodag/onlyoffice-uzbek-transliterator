#!/usr/bin/env bash
# fix-ai-chat.sh testlari. Vaqtinchalik papkadagi soxta plaginda ishlaydi,
# haqiqiy ONLYOFFICE'ga tegmaydi. Ishga tushirish: bash test.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
export AI_FIX_BACKUP_DIR="$TMP/backups"
# Plagindagi xatoli siklning qisqartirilgan nusxasi.
BUG='x();for(const m of p.choices){if(r)break;const u=m.delta;if(m.finish_reason){r=!0;break}y(u)}'
OK=0
run() { bash "$HERE/fix-ai-chat.sh" --dir "$P" "$@" 2>&1; }
has() { case "$2" in *"$3"*) OK=$((OK+1)) ;; *) echo "YIQILDI: $1"; echo "$2"; exit 1 ;; esac; }
same() { if cmp -s "$2" "$3"; then OK=$((OK+1)); else echo "YIQILDI: $1"; exit 1; fi; }
# Nomida bo'sh joy va {} bor papka: haqiqiy yo'l ham shunday.
plugin() { P="$TMP/$1 x/{GUID}"; mkdir -p "$P/chunks"; echo '{"version": "0.0.1"}' > "$P/config.json"; printf '%s' "$2" > "$P/chunks/a.js"; cp "$P/chunks/a.js" "$TMP/orig.js"; }

plugin fix "$BUG"
has  "check xatoni topadi" "$(run --check)" "XATO BOR"
same "check faylga tegmaydi" "$P/chunks/a.js" "$TMP/orig.js"
has  "tuzatadi" "$(run)" "Tuzatildi"
has  "ifoda qo'shilgan" "$(cat "$P/chunks/a.js")" 'of p.choices.flatMap(c=>c.finish_reason&&c.delta?[{...c,finish_reason:null},{...c,delta:{}}]:[c])){if(r)'
cp "$P/chunks/a.js" "$TMP/fixed.js"
has  "ikkinchi marta tegmaydi" "$(run)" "allaqachon"
same "ikki marta qo'shilmaydi" "$P/chunks/a.js" "$TMP/fixed.js"
has  "qaytaradi" "$(run --restore)" "olib tashlandi"
same "asl holat baytma-bayt" "$P/chunks/a.js" "$TMP/orig.js"

plugin renamed 'for(const $a of _b.choices){if(q1)break;const d$=$a.delta;if($a.finish_reason){'
has  "boshqa o'zgaruvchi nomlari" "$(run)" "Tuzatildi"
plugin official 'for(const e of n.choices){const t=e.delta;use(t);if(e.finish_reason){}}'
has  "tuzatilgan versiyaga tegmaydi" "$(run)" "topilmadi"
same "rasmiy fayl o'zgarmagan" "$P/chunks/a.js" "$TMP/orig.js"
plugin double "$BUG$BUG"
has  "noaniq holatda to'xtaydi" "$(run || true)" "bir nechta"
same "noaniq fayl o'zgarmagan" "$P/chunks/a.js" "$TMP/orig.js"
plugin Fake.app/in "$BUG"; P="$TMP/Fake.app/p"; mkdir -p "$P"
has  "ilova ichiga tegmaydi" "$(run || true)" "ilova ichida"
echo "Hammasi o'tdi: $OK ta tekshiruv"
