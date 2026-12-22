#!/usr/bin/env bash
#
# ONLYOFFICE "AI" plaginidagi (AI Chat) bitta xatoni tuzatadi.
# Transliterator plaginiga aloqasi yo'q, mustaqil yordamchi skript.
#
# XATO NIMADA
#   AI Chat model javobini bo'laklab (stream) o'qiydi. Ba'zi lokal serverlar
#   (masalan, vLLM) ma'lumotning oxirgi qismini javob tugaganini bildiruvchi
#   "finish_reason" bilan bitta bo'lakda yuborishi mumkin. Plagin esa
#   "finish_reason" ni ko'rishi bilan o'qishni to'xtatadi va o'sha qismni
#   tashlab yuboradi. Natijada buyruq chala qoladi ("Parameter 'topic' is
#   required.") va AI slayd yarata olmaydi.
#
# TUZATISH NIMA QILADI
#   Bunday bo'lakni ikkiga ajratadi: avval ma'lumot, keyin "finish_reason".
#       for(const m of p.choices){...}
#   o'rniga
#       for(const m of p.choices.flatMap(c=>...)){...}
#
# QACHON KERAK EMAS
#   ONLYOFFICE buni @onlyoffice/ai-chat 1.0.2 kutubxonasida o'zi tuzatgan.
#   Shu kutubxona bilan chiqqan plaginda skript hech narsani o'zgartirmaydi.
#
# ISHLATISH
#   bash fix-ai-plugin.sh             tekshiradi, zaxira oladi va tuzatadi
#   bash fix-ai-plugin.sh --check     faqat tekshiradi, hech narsa yozmaydi
#   bash fix-ai-plugin.sh --restore   tuzatishni bekor qiladi
#   Qo'shimcha:
#     --dir PAPKA      plagin papkasi (odatda o'zi topadi)
#     --backups PAPKA  zaxiralar papkasi
#
# CHIQISH KODI
#   0  hammasi joyida (tuzatildi yoki tuzatish shart emas)
#   1  xatolik: plagin topilmadi yoki uning kodi skriptga notanish
#   3  faqat --check: xato bor, tuzatish kerak

set -euo pipefail

# ONLYOFFICE AI plaginining o'zgarmas identifikatori (papka nomi ham shu).
GUID='{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}'

MODE=fix
PLUGIN_DIR=""
BACKUP_DIR="$HOME/onlyoffice-ai-plugin-backups"

die() { echo "XATO: $*" >&2; exit 1; }

# Fayl boshidagi izohni yordam matni sifatida ko'rsatadi.
usage() { awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$0"; }

while [ $# -gt 0 ]; do
	case "$1" in
		--check)   MODE=check ;;
		--restore) MODE=restore ;;
		--dir)     [ $# -ge 2 ] || die "--dir dan keyin papka yozing"; PLUGIN_DIR="$2"; shift ;;
		--backups) [ $# -ge 2 ] || die "--backups dan keyin papka yozing"; BACKUP_DIR="$2"; shift ;;
		-h|--help) usage; exit 0 ;;
		*)         die "noma'lum parametr: $1 (yordam: --help)" ;;
	esac
	shift
done

command -v perl >/dev/null || die "perl topilmadi"

# --- 1. Plaginni topish -----------------------------------------------------
# Faqat foydalanuvchi papkasi qaraladi. ONLYOFFICE.app ichidagi faylni
# o'zgartirish ilovaning raqamli imzosini buzadi, shuning uchun unga tegmaymiz.
if [ -z "$PLUGIN_DIR" ]; then
	for base in \
		"$HOME/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data/addon/sdkjs-plugins" \
		"${XDG_DATA_HOME:-$HOME/.local/share}/onlyoffice/desktopeditors/sdkjs-plugins"
	do
		if [ -d "$base/$GUID" ]; then PLUGIN_DIR="$base/$GUID"; break; fi
	done
	[ -n "$PLUGIN_DIR" ] || die "AI plagin topilmadi. ONLYOFFICE'da o'rnatilganini tekshiring yoki papkani --dir bilan ko'rsating."
fi
[ -f "$PLUGIN_DIR/config.json" ] || die "bu papkada plagin yo'q: $PLUGIN_DIR"
PLUGIN_DIR="$(cd "$PLUGIN_DIR" && pwd -P)"
case "$PLUGIN_DIR" in
	*.app/*) die "plagin ilova ichida turibdi, unga tegib bo'lmaydi: $PLUGIN_DIR" ;;
esac
grep -qF "$GUID" "$PLUGIN_DIR/config.json" || die "bu ONLYOFFICE AI plagini emas: $PLUGIN_DIR"

VERSION="$(perl -0777 -ne 'print $1 if /"version"\s*:\s*"([^"]+)"/' "$PLUGIN_DIR/config.json")"
echo "Plagin:  $PLUGIN_DIR"
echo "Versiya: ${VERSION:-?}"

# --- 2. Kodni tahlil qilish -------------------------------------------------
# Fayl va o'zgaruvchi nomlari har versiyada boshqacha bo'lishi mumkin, shuning
# uchun nomga emas, kodning shakliga qaraymiz.
#   count  FAYL  -> "xatoli tuzatilgan" (nechta joy topilgani)
#   fix    FAYL  -> tuzatilgan matnni chiqaradi
#   revert FAYL  -> tuzatishdan oldingi matnni chiqaradi
engine() {
	perl -0777 -e '
		use strict; use warnings;
		my ($cmd, $file) = @ARGV;
		open(my $in, "<:raw", $file) or die "$file: $!\n";
		my $s = <$in>; close $in;
		my $id    = qr/[A-Za-z_\$][\w\$]*/;
		my $patch = ".flatMap(c=>c.finish_reason&&c.delta?[{...c,finish_reason:null},{...c,delta:{}}]:[c])";
		# Xatoning belgisi: sikl boshida, delta oqilishidan OLDIN finish_reason
		# tekshiriladi. Rasman tuzatilgan kodda bu tekshiruv sikl oxirida turadi.
		my $head = qr/for\s*\(\s*(?:const|let|var)\s+(?<item>$id)\s+of\s+$id\.choices/;
		my $tail = q/\s*\)\s*\{[^{}]{0,200}?if\s*\(\s*\k<item>\.finish_reason\s*\)\s*\{/;
		my $bug  = qr/(?<loop>$head)(?=$tail)/;
		my $done = qr/(?<loop>$head)\Q$patch\E(?=$tail)/;
		if ($cmd eq "count") {
			my $b = 0; $b++ while $s =~ /$bug/g;
			my $d = 0; $d++ while $s =~ /$done/g;
			print "$b $d\n"; exit 0;
		}
		if    ($cmd eq "fix")    { $s =~ s/$bug/$+{loop}$patch/g; }
		elsif ($cmd eq "revert") { $s =~ s/$done/$+{loop}/g; }
		binmode STDOUT; print $s;
	' "$1" "$2"
}

BUGGY=""; FIXED=""; NBUGGY=0; NFIXED=0; NREADERS=0
while IFS= read -r -d '' f; do
	NREADERS=$((NREADERS + 1))
	read -r b d < <(engine count "$f") || die "faylni o'qib bo'lmadi: $f"
	# Bitta faylda bittadan ortiq mos joy bo'lsa, taxmin qilmaymiz.
	[ $((b + d)) -le 1 ] || die "kutilmagan kod ($b xatoli, $d tuzatilgan joy): $f"
	if [ "$b" = 1 ]; then BUGGY="$f"; NBUGGY=$((NBUGGY + 1)); fi
	if [ "$d" = 1 ]; then FIXED="$f"; NFIXED=$((NFIXED + 1)); fi
done < <(find "$PLUGIN_DIR" -type f -name '*.js' -exec grep -q 'finish_reason' {} \; -print0)

[ "$((NBUGGY + NFIXED))" -le 1 ] || die "xato bir nechta faylda topildi, skript bunday versiyani bilmaydi."

# --- 3. Faylni xavfsiz almashtirish -----------------------------------------
# Yangi matn avval vaqtinchalik faylga yoziladi va tekshiriladi. Shundan
# keyingina asl fayl o'rniga qo'yiladi, yarim yozilgan fayl qolmaydi.
rewrite() { # $1 = fix|revert, $2 = fayl, $3 = kutilgan "xatoli tuzatilgan" soni
	local tmp="$2.tmp.$$"
	trap 'rm -f "'"$tmp"'"' EXIT
	cp -p "$2" "$tmp"                 # fayl ruxsatlari saqlansin
	engine "$1" "$2" > "$tmp"
	[ "$(engine count "$tmp")" = "$3" ] || die "tekshiruvdan o'tmadi, asl fayl o'zgarmadi."
	mv -f "$tmp" "$2"
	trap - EXIT
}

restart_note() {
	echo "Endi hujjatlarni saqlab, ONLYOFFICE'dan to'liq chiqing (Mac: Cmd+Q) va qayta oching."
}

# --- 4. Buyruqni bajarish ---------------------------------------------------
if [ "$MODE" = restore ]; then
	if [ "$NFIXED" = 0 ]; then echo "Bu skript qo'ygan tuzatish topilmadi, hech narsa o'zgarmadi."; exit 0; fi
	rewrite revert "$FIXED" "1 0"
	echo "Tuzatish bekor qilindi: ${FIXED#"$PLUGIN_DIR"/}"
	restart_note
	exit 0
fi

if [ "$NFIXED" = 1 ]; then echo "Tuzatish allaqachon qo'yilgan, hech narsa qilish shart emas."; exit 0; fi

if [ "$NBUGGY" = 0 ]; then
	[ "$NREADERS" -gt 0 ] || die "AI Chat kodi topilmadi, plagin tuzilishi o'zgargan bo'lishi mumkin."
	echo "Xatoli kod topilmadi (rasman tuzatilgan yoki kod o'zgargan), hech narsa o'zgarmadi."
	exit 0
fi

echo "Xato topildi: ${BUGGY#"$PLUGIN_DIR"/}"
if [ "$MODE" = check ]; then echo "Tuzatish uchun skriptni --check siz ishga tushiring."; exit 3; fi

# Tuzatishdan oldin butun plagin papkasining zaxirasi olinadi va o'qilishi
# tekshiriladi. Zaxira olinmasa, plaginga tegilmaydi.
mkdir -p "$BACKUP_DIR"
BACKUP="$BACKUP_DIR/ai-plugin-${VERSION:-unknown}-$(date +%Y%m%d-%H%M%S).tar.gz"
tar -czf "$BACKUP" -C "$(dirname "$PLUGIN_DIR")" "$(basename "$PLUGIN_DIR")" || die "zaxira olinmadi, plagin o'zgarmadi."
tar -tzf "$BACKUP" >/dev/null || die "zaxira o'qilmadi, plagin o'zgarmadi."
echo "Zaxira:  $BACKUP"

rewrite fix "$BUGGY" "0 1"
echo "Tuzatildi."
restart_note
