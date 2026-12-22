#!/usr/bin/env bash
#
# ONLYOFFICE "AI" plaginidagi (AI Chat) bitta xatoni tuzatadi.
# Transliterator plaginiga aloqasi yo'q, mustaqil yordamchi skript.
# macOS va Linux uchun. Windows'da fix-ai-plugin.cmd (PowerShell) ni ishlating.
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

# Windows (Git Bash): C:\... yo'llarini /c/... ko'rinishiga o'tkazamiz,
# aks holda tar "C:" ni tarmoqdagi kompyuter nomi deb tushunadi.
if command -v cygpath >/dev/null; then
	BACKUP_DIR="$(cygpath -u "$BACKUP_DIR")"
	[ -z "$PLUGIN_DIR" ] || PLUGIN_DIR="$(cygpath -u "$PLUGIN_DIR")"
fi

# --- 1. Plaginni topish -----------------------------------------------------
# Faqat foydalanuvchi papkalari qaraladi. Ilova ichidagi (ONLYOFFICE.app,
# /opt, Program Files) faylga tegmaymiz: macOS'da bu raqamli imzoni buzadi,
# Linux va Windows'da esa ilova yangilanganda baribir o'chib ketadi.
# Plagin Plaginlar menejeri orqali yangilanganda yangi nusxasi foydalanuvchi
# papkasiga tushadi va ONLYOFFICE ilova ichidagisi o'rniga shuni ishlatadi.
candidates() {
	local roots=() r
	case "$(uname -s)" in
		Darwin)
			roots+=("$HOME/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data") ;;
		MINGW*|MSYS*|CYGWIN*)
			# Windows (Git Bash): %LOCALAPPDATA%\ONLYOFFICE\DesktopEditors\data
			for r in "${LOCALAPPDATA:-}" "${APPDATA:-}"; do
				[ -n "$r" ] || continue
				if command -v cygpath >/dev/null; then r="$(cygpath -u "$r")"; fi
				roots+=("$r/ONLYOFFICE/DesktopEditors/data")
			done ;;
		*)
			local x="${XDG_DATA_HOME:-$HOME/.local/share}"
			roots+=(
				"$x/onlyoffice/desktopeditors"
				"$x/onlyoffice/desktopeditors/data"
				"$HOME/.var/app/org.onlyoffice.desktopeditors/data/onlyoffice/desktopeditors"
				"$HOME/snap/onlyoffice-desktopeditors/current/.local/share/onlyoffice/desktopeditors"
			) ;;
	esac
	for r in "${roots[@]}"; do
		printf '%s\n' "$r/addon/sdkjs-plugins/$GUID" "$r/sdkjs-plugins/$GUID"
	done
}

# Papkani tekshiradi va uning to'liq yo'lini DIRS ro'yxatiga qo'shadi.
add_dir() {
	local d="$1"
	[ -f "$d/config.json" ] || die "bu papkada plagin yo'q: $d"
	d="$(cd "$d" && pwd -P)"
	case "$d" in
		*.app/*|/opt/*|/usr/*|/snap/*|*/[Pp]rogram\ [Ff]iles*)
			die "plagin ilova ichida turibdi, unga tegmaymiz: $d" ;;
	esac
	grep -qF "$GUID" "$d/config.json" || die "bu ONLYOFFICE AI plagini emas: $d"
	DIRS+=("$d")
}

DIRS=()
if [ -n "$PLUGIN_DIR" ]; then
	add_dir "$PLUGIN_DIR"
else
	while IFS= read -r c; do
		if [ -f "$c/config.json" ]; then add_dir "$c"; fi
	done < <(candidates)
	if [ "${#DIRS[@]}" -eq 0 ]; then
		echo "AI plagin foydalanuvchi papkasida topilmadi."
		echo "Demak, ilova bilan birga kelgan nusxa ishlatilmoqda. U 3.3 dan eski va bu xato unda yo'q."
		echo "AI plagin Plaginlar menejeri orqali yangilangan bo'lsa, papkani --dir bilan ko'rsating."
		exit 0
	fi
fi

# --- 2. Kodni tahlil qilish -------------------------------------------------
# Fayl va o'zgaruvchi nomlari har versiyada boshqacha bo'lishi mumkin, shuning
# uchun nomga emas, kodning shakliga qaraymiz.
#   count  FAYL  -> "xatoli tuzatilgan" (nechta joy topilgani)
#   fix    FAYL  -> tuzatilgan matnni chiqaradi
#   revert FAYL  -> tuzatishdan oldingi matnni chiqaradi
# Xuddi shu qoidalar fix-ai-plugin.ps1 da ham bor, ularni birga o'zgartiring.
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

# --- 3. Faylni xavfsiz almashtirish -----------------------------------------
# Yangi matn avval vaqtinchalik faylga yoziladi va tekshiriladi. Shundan
# keyingina asl fayl o'rniga qo'yiladi, yarim yozilgan fayl qolmaydi.
rewrite() { # $1 = fix|revert, $2 = fayl, $3 = kutilgan "xatoli tuzatilgan" soni
	local tmp="$2.tmp.$$"
	trap 'rm -f "'"$tmp"'"' EXIT
	cp -p "$2" "$tmp" || die "vaqtinchalik fayl yaratilmadi, asl fayl o'zgarmadi."   # ruxsatlar saqlansin
	engine "$1" "$2" > "$tmp" || die "fayl o'qilmadi, asl fayl o'zgarmadi."
	[ "$(engine count "$tmp")" = "$3" ] || die "tekshiruvdan o'tmadi, asl fayl o'zgarmadi."
	mv -f "$tmp" "$2" || die "fayl almashtirilmadi: $2"
	trap - EXIT
}

# --- 4. Bitta plagin papkasi bilan ishlash ----------------------------------
# Natija kodi: 0 joyida, 2 o'zgartirildi (qayta ishga tushirish kerak), 3 xato bor (--check).
process() {
	local dir="$1" version f b d
	local buggy="" fixed="" nbuggy=0 nfixed=0 nreaders=0
	version="$(perl -0777 -ne 'print $1 if /"version"\s*:\s*"([^"]+)"/' "$dir/config.json")"
	echo "Plagin:  $dir"
	echo "Versiya: ${version:-?}"

	while IFS= read -r -d '' f; do
		nreaders=$((nreaders + 1))
		read -r b d < <(engine count "$f") || die "faylni o'qib bo'lmadi: $f"
		# Bitta faylda bittadan ortiq mos joy bo'lsa, taxmin qilmaymiz.
		[ $((b + d)) -le 1 ] || die "kutilmagan kod ($b xatoli, $d tuzatilgan joy): $f"
		if [ "$b" = 1 ]; then buggy="$f"; nbuggy=$((nbuggy + 1)); fi
		if [ "$d" = 1 ]; then fixed="$f"; nfixed=$((nfixed + 1)); fi
	done < <(find "$dir" -type f -name '*.js' -exec grep -q 'finish_reason' {} \; -print0)

	[ "$((nbuggy + nfixed))" -le 1 ] || die "xato bir nechta faylda topildi, skript bunday versiyani bilmaydi."

	if [ "$MODE" = restore ]; then
		if [ "$nfixed" = 0 ]; then echo "Bu skript qo'ygan tuzatish topilmadi, hech narsa o'zgarmadi."; return 0; fi
		rewrite revert "$fixed" "1 0"
		echo "Tuzatish bekor qilindi: ${fixed#"$dir"/}"
		return 2
	fi

	if [ "$nfixed" = 1 ]; then echo "Tuzatish allaqachon qo'yilgan, hech narsa qilish shart emas."; return 0; fi

	if [ "$nbuggy" = 0 ]; then
		if [ "$nreaders" -eq 0 ]; then
			echo "Bu versiyada AI Chat'ning oqim kodi yo'q, demak xato ham yo'q. Hech narsa o'zgarmadi."
		else
			echo "Xatoli kod topilmadi (rasman tuzatilgan yoki kod o'zgargan), hech narsa o'zgarmadi."
		fi
		return 0
	fi

	echo "Xato topildi: ${buggy#"$dir"/}"
	if [ "$MODE" = check ]; then echo "Tuzatish uchun skriptni --check siz ishga tushiring."; return 3; fi

	# Tuzatishdan oldin butun plagin papkasining zaxirasi olinadi va o'qilishi
	# tekshiriladi. Zaxira olinmasa, plaginga tegilmaydi.
	mkdir -p "$BACKUP_DIR" || die "zaxira papkasi yaratilmadi: $BACKUP_DIR"
	local backup
	backup="$BACKUP_DIR/ai-plugin-${version:-unknown}-$(date +%Y%m%d-%H%M%S)-$$.tar.gz"
	tar -czf "$backup" -C "$(dirname "$dir")" "$(basename "$dir")" || die "zaxira olinmadi, plagin o'zgarmadi."
	tar -tzf "$backup" >/dev/null || die "zaxira o'qilmadi, plagin o'zgarmadi."
	echo "Zaxira:  $backup"

	rewrite fix "$buggy" "0 1"
	echo "Tuzatildi."
	return 2
}

# --- 5. Hammasini bajarish --------------------------------------------------
RESULT=0
for dir in "${DIRS[@]}"; do
	rc=0; process "$dir" || rc=$?
	[ "$rc" -le "$RESULT" ] || RESULT=$rc
	echo
done

case "$RESULT" in
	2) echo "Endi hujjatlarni saqlab, ONLYOFFICE'dan to'liq chiqing (Mac: Cmd+Q) va qayta oching."; exit 0 ;;
	3) exit 3 ;;
	*) exit 0 ;;
esac
