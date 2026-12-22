#!/usr/bin/env bash
#
# ONLYOFFICE Desktop'dagi AI plagini (AI Chat) uchun vaqtinchalik tuzatish.
#
# MUAMMO
#   Model javobni bo'laklab (stream) yuboradi. Plagin `finish_reason` kelgan
#   oxirgi bo'lakni ko'rishi bilan o'qishni to'xtatadi va shu bo'lak ichidagi
#   ma'lumotni tashlab yuboradi. Ba'zi serverlar buyruqning oxirini (masalan,
#   `"}` belgilarini) aynan shu bo'lakda yuboradi. Natijada JSON chala qoladi,
#   asbob bo'sh parametr oladi va AI hujjatga yoza olmaydi:
#       Parameter 'topic' is required.
#
# YECHIM
#   Oxirgi bo'lak ikkiga ajratiladi: avval ma'lumot, keyin alohida
#   `finish_reason`. Bitta faylda bitta ifoda o'zgaradi, boshqa hech narsa emas.
#
# QACHON KERAK EMAS
#   Xato @onlyoffice/ai-chat 1.0.2 kutubxonasida rasman tuzatilgan. Plaginning
#   shu kutubxona bilan yig'ilgan versiyasi o'rnatilgan bo'lsa, skript xatoni
#   topmaydi va hech narsaga tegmaydi.
#
# ISHLATISH
#   bash fix-ai-chat.sh             tuzatish (avval zaxira oladi)
#   bash fix-ai-chat.sh --check     faqat tekshirish, hech narsa o'zgarmaydi
#   bash fix-ai-chat.sh --restore   tuzatishni olib tashlash
#   bash fix-ai-chat.sh --dir PAPKA plagin boshqa joyda bo'lsa (papka yo'li)
#
# Internetga ulanmaydi, API kalit va sozlamalarni o'qimaydi.
# Litsenziya: AGPL-3.0 (repo ildizidagi LICENSE).

set -euo pipefail

# AI plaginining doimiy identifikatori: papkasi ham shu nomda.
GUID='{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}'
# macOS'da ONLYOFFICE yuklab olgan plaginlar turadigan joy.
PLUGIN_DIR="$HOME/Library/Application Support/asc.onlyoffice.ONLYOFFICE/data/addon/sdkjs-plugins/$GUID"
BACKUP_ROOT="${AI_FIX_BACKUP_DIR:-$HOME/onlyoffice-ai-chat-fix-backups}"
MODE=fix

die() { echo "XATO: $*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --check)   MODE=check ;;
    --restore) MODE=restore ;;
    --dir)     [ $# -ge 2 ] || die "--dir dan keyin papka yo'lini yozing"
               PLUGIN_DIR="$2"; shift ;;
    -h|--help) sed -n '3,/^$/s/^# \{0,1\}//p' "$0"; exit 0 ;;
    *)         die "noma'lum parametr: $1 (yordam: --help)" ;;
  esac
  shift
done

command -v perl >/dev/null || die "perl topilmadi"
[ -d "$PLUGIN_DIR" ] || die "AI plagini topilmadi: $PLUGIN_DIR
Boshqa joyda bo'lsa: bash fix-ai-chat.sh --dir \"PAPKA\""
# Haqiqiy yo'lni olamiz, havola (symlink) orqali .app ichiga tushib qolmaslik uchun.
PLUGIN_DIR="$(cd "$PLUGIN_DIR" && pwd -P)"
# Ilova ichidagi faylni o'zgartirish uning raqamli imzosini buzadi.
case "$PLUGIN_DIR/" in
  *.app/*) die "bu papka ilova ichida, unga tegib bo'lmaydi: $PLUGIN_DIR" ;;
esac
[ -f "$PLUGIN_DIR/config.json" ] || die "bu plagin papkasi emas (config.json yo'q): $PLUGIN_DIR"

# Barcha ishni perl bajaradi: u macOS'da tayyor turadi va faylni baytma-bayt o'qiydi.
#   perl_js count FAYL...  har fayl uchun: "<xatoli> <tuzatilgan> <yo'l>"
#   perl_js fix FAYL       tuzatilgan matnni chiqaradi
#   perl_js restore FAYL   asl matnni chiqaradi
perl_js() {
  perl -e '
    use strict; use warnings;
    my $mode = shift @ARGV;
    # Fayl siqilgan (minified), o`zgaruvchi nomlari versiyadan versiyaga
    # o`zgarishi mumkin. Shuning uchun nomni emas, kod shaklini qidiramiz.
    my $id   = q~[A-Za-z_$][\w$]*~;
    # for(const X of Y.choices){if(Z)break;const D=X.delta;if(X.finish_reason){
    # Qavs ichidagi nom (X) keyin \1 orqali qayta tekshiriladi.
    my $head = "for\\(const ($id) of $id\\.choices";
    my $tail = "\\)\\{if\\($id\\)break;const $id=\\1\\.delta;if\\(\\1\\.finish_reason\\)\\{";
    # Qo`shiladigan ifoda: oxirgi bo`lakni ma`lumot va yakunga ajratadi.
    my $fix  = ".flatMap(c=>c.finish_reason&&c.delta?"
             . "[{...c,finish_reason:null},{...c,delta:{}}]:[c])";
    for my $path (@ARGV) {
      open(my $fh, "<:raw", $path) or die "$path: $!\n";
      my $code = do { local $/; <$fh> };
      $code = "" unless defined $code;
      if ($mode eq "count") {
        my $bug  = () = $code =~ /$head$tail/g;
        my $done = () = $code =~ /$head\Q$fix\E$tail/g;
        print "$bug $done $path\n" if $bug || $done;
        next;
      }
      # \K — undan oldingi matn joyida qoladi.
      if ($mode eq "fix") { $code =~ s/$head\K(?=$tail)/$fix/ or die "xatoli joy topilmadi\n"; }
      else                { $code =~ s/$head\K\Q$fix\E(?=$tail)// or die "tuzatish topilmadi\n"; }
      binmode STDOUT; print $code;
    }
  ' "$@"
}

# Plagindagi barcha .js fayllarni yig'ib, xatoli joyni qidiramiz.
FILES=()
while IFS= read -r -d '' f; do FILES+=("$f"); done < <(find "$PLUGIN_DIR" -type f -name '*.js' -print0)
[ "${#FILES[@]}" -gt 0 ] || die "plaginda .js fayl yo'q: $PLUGIN_DIR"
FOUND="$(perl_js count "${FILES[@]}")"

BUGGY="$(printf '%s\n' "$FOUND" | awk '{n+=$1} END{print n+0}')"
FIXED="$(printf '%s\n' "$FOUND" | awk '{n+=$2} END{print n+0}')"
VERSION="$(sed -n 's/.*"version"[^"]*"\([^"]*\)".*/\1/p' "$PLUGIN_DIR/config.json" | head -1)"
echo "AI plagini: ${VERSION:-?}"

# Kod kutilganidek bo'lmasa, taxmin qilmaymiz: to'xtaymiz.
[ $((BUGGY + FIXED)) -le 1 ] || die "o'xshash joy bir nechta (xatoli: $BUGGY, tuzatilgan: $FIXED). Hech narsa o'zgartirilmadi."

if [ $((BUGGY + FIXED)) -eq 0 ]; then
  echo "Ma'lum xato topilmadi: rasman tuzatilgan yoki kod o'zgargan. Hech narsa o'zgartirilmadi."
  exit 0
fi
TARGET="${FOUND#* * }"

case "$MODE" in
  check)
    if [ "$BUGGY" -eq 1 ]; then echo "Holat: XATO BOR, tuzatish kerak."
    else echo "Holat: tuzatish qo'yilgan."; fi
    echo "Fayl: $TARGET"; exit 0 ;;
  fix)
    [ "$BUGGY" -eq 1 ] || { echo "Tuzatish allaqachon qo'yilgan."; exit 0; } ;;
  restore)
    [ "$FIXED" -eq 1 ] || { echo "Tuzatish qo'yilmagan, qaytaradigan narsa yo'q."; exit 0; } ;;
esac

# Zaxira: o'zgarishdan oldingi fayl, har safar alohida papkada.
mkdir -p "$BACKUP_ROOT"
BACKUP="$(mktemp -d "$BACKUP_ROOT/$(date +%Y%m%d-%H%M%S)-XXXXXX")"
cp -p "$TARGET" "$BACKUP/"
COPY="$BACKUP/$(basename "$TARGET")"
cmp -s "$TARGET" "$COPY" || die "zaxira asl faylga mos kelmadi. Hech narsa o'zgartirilmadi."

# Yangi matnni avval vaqtinchalik faylga yozamiz va tekshiramiz, keyin joyiga qo'yamiz.
NEW="$(mktemp)"; trap 'rm -f "$NEW"' EXIT
perl_js "$MODE" "$TARGET" > "$NEW"
if [ "$MODE" = fix ]; then WANT="0 1"; else WANT="1 0"; fi
[ "$(perl_js count "$NEW" | cut -d' ' -f1,2)" = "$WANT" ] || die "natija kutilganidek emas. Hech narsa o'zgartirilmadi."

# `cat >` faylning ruxsatlari va egasini saqlab qoladi. Yozish uzilib qolsa, zaxiradan qaytaramiz.
if ! cat "$NEW" > "$TARGET" || ! cmp -s "$NEW" "$TARGET"; then
  cat "$COPY" > "$TARGET" || true
  die "yozib bo'lmadi. Asl nusxa: $COPY"
fi

if [ "$MODE" = fix ]; then echo "Tuzatildi: $TARGET"; else echo "Tuzatish olib tashlandi: $TARGET"; fi
echo "Oldingi nusxa: $COPY"
echo "Endi hujjatlarni saqlang, ONLYOFFICE'dan to'liq chiqing va qayta oching."
