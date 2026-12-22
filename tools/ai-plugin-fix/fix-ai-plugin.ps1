<#
.SYNOPSIS
  ONLYOFFICE "AI" plaginidagi (AI Chat) bitta xatoni tuzatadi. Windows uchun.

.DESCRIPTION
  fix-ai-plugin.sh ning Windows (PowerShell) varianti, ishlash tartibi bir xil.
  Oddiy foydalanuvchi uchun eng osoni: fix-ai-plugin.cmd faylini ikki marta bosish.

  XATO NIMADA: AI Chat model javobini bo'laklab o'qiydi. Ba'zi lokal serverlar
  (masalan, vLLM) oxirgi ma'lumotni "finish_reason" bilan bitta bo'lakda
  yuboradi, plagin esa o'sha bo'lakni tashlab yuboradi. Natijada buyruq chala
  qoladi ("Parameter 'topic' is required.") va AI slayd yarata olmaydi.

  TUZATISH: bunday bo'lakni ikkiga ajratadi (avval ma'lumot, keyin finish_reason).
  ONLYOFFICE buni @onlyoffice/ai-chat 1.0.2 da o'zi tuzatgan; shu kutubxona bilan
  chiqqan plaginda skript hech narsani o'zgartirmaydi.

  CHIQISH KODI: 0 joyida, 1 xatolik, 3 faqat -Check: xato bor, tuzatish kerak.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File fix-ai-plugin.ps1 -Check
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File fix-ai-plugin.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File fix-ai-plugin.ps1 -Restore
#>
[CmdletBinding()]
param(
	[switch]$Check,      # faqat tekshiradi, hech narsa yozmaydi
	[switch]$Restore,    # tuzatishni bekor qiladi
	[string]$Dir = "",   # plagin papkasi (odatda o'zi topadi)
	[string]$Backups = "" # zaxiralar papkasi
)

# PowerShell 5.1 (Windows'da standart) bilan ham ishlashi kerak: ?? , ?: va
# boshqa yangi sintaksis ishlatilmaydi.
Set-StrictMode -Version 2
$ErrorActionPreference = 'Stop'

$GUID = '{9DC93CDB-B576-4F0C-B55E-FCC9C48DD007}'
$Mode = 'fix'
if ($Check)   { $Mode = 'check' }
if ($Restore) { $Mode = 'restore' }
if (-not $Backups) { $Backups = Join-Path $HOME 'onlyoffice-ai-plugin-backups' }

# Fayllar baytma-bayt saqlanishi uchun Latin-1 bilan o'qib-yoziladi
# (minifikatsiya qilingan JS ichida UTF-8 belgilar ham bor, ular buzilmaydi).
$Latin1 = [Text.Encoding]::GetEncoding(28591)

function Say([string]$msg) { [Console]::Out.WriteLine($msg) }

function Die([string]$msg) {
	[Console]::Error.WriteLine("XATO: $msg")
	exit 1
}

# --- 1. Plaginni topish ------------------------------------------------------
# Faqat foydalanuvchi papkasi qaraladi. Program Files ichidagi nusxaga
# tegilmaydi: ilova yangilanganda u baribir almashadi.
function Get-Candidates {
	$roots = @()
	if ($env:OS -eq 'Windows_NT') {
		foreach ($r in @($env:LOCALAPPDATA, $env:APPDATA)) {
			if ($r) { $roots += (Join-Path $r 'ONLYOFFICE\DesktopEditors\data') }
		}
	} elseif ($IsMacOS) {
		$roots += (Join-Path $HOME 'Library/Application Support/asc.onlyoffice.ONLYOFFICE/data')
	} else {
		$x = $env:XDG_DATA_HOME
		if (-not $x) { $x = Join-Path $HOME '.local/share' }
		$roots += (Join-Path $x 'onlyoffice/desktopeditors')
		$roots += (Join-Path $x 'onlyoffice/desktopeditors/data')
	}
	foreach ($r in $roots) {
		Join-Path (Join-Path $r 'addon/sdkjs-plugins') $GUID
		Join-Path (Join-Path $r 'sdkjs-plugins') $GUID
	}
}

function Resolve-PluginDir([string]$d) {
	if (-not (Test-Path -LiteralPath (Join-Path $d 'config.json') -PathType Leaf)) { Die "bu papkada plagin yo'q: $d" }
	$full = (Resolve-Path -LiteralPath $d).ProviderPath
	if ($full -match '(?i)\\Program Files|\.app[\\/]|^/opt/|^/usr/|^/snap/') {
		Die "plagin ilova ichida turibdi, unga tegmaymiz: $full"
	}
	$cfg = [IO.File]::ReadAllText((Join-Path $full 'config.json'), $Latin1)
	if (-not $cfg.Contains($GUID)) { Die "bu ONLYOFFICE AI plagini emas: $full" }
	return $full
}

$dirs = @()
if ($Dir) {
	$dirs += (Resolve-PluginDir $Dir)
} else {
	foreach ($c in Get-Candidates) {
		if (Test-Path -LiteralPath (Join-Path $c 'config.json') -PathType Leaf) { $dirs += (Resolve-PluginDir $c) }
	}
	if ($dirs.Count -eq 0) {
		Say "AI plagin foydalanuvchi papkasida topilmadi."
		Say "Demak, ilova bilan birga kelgan nusxa ishlatilmoqda. U 3.3 dan eski va bu xato unda yo'q."
		Say "AI plagin Plaginlar menejeri orqali yangilangan bo'lsa, papkani -Dir bilan ko'rsating."
		exit 0
	}
}

# --- 2. Kodni tahlil qilish ---------------------------------------------------
# fix-ai-plugin.sh dagi qoidalarning aynan o'zi. Ularni birga o'zgartiring.
$Id    = '[A-Za-z_$][\w$]*'
$Patch = '.flatMap(c=>c.finish_reason&&c.delta?[{...c,finish_reason:null},{...c,delta:{}}]:[c])'
$Head  = "for\s*\(\s*(?:const|let|var)\s+(?<item>$Id)\s+of\s+$Id\.choices"
$Tail  = '\s*\)\s*\{[^{}]{0,200}?if\s*\(\s*\k<item>\.finish_reason\s*\)\s*\{'
$BugRe  = New-Object Text.RegularExpressions.Regex("(?<loop>$Head)(?=$Tail)")
$DoneRe = New-Object Text.RegularExpressions.Regex("(?<loop>$Head)$([regex]::Escape($Patch))(?=$Tail)")

function Get-Counts([string]$text) {
	return @($BugRe.Matches($text).Count, $DoneRe.Matches($text).Count)
}

function Convert-Text([string]$cmd, [string]$text) {
	if ($cmd -eq 'fix') {
		return $BugRe.Replace($text, [Text.RegularExpressions.MatchEvaluator]{ param($m) $m.Groups['loop'].Value + $Patch })
	}
	return $DoneRe.Replace($text, [Text.RegularExpressions.MatchEvaluator]{ param($m) $m.Groups['loop'].Value })
}

# --- 3. Faylni xavfsiz almashtirish ------------------------------------------
# Yangi matn avval vaqtinchalik faylga yoziladi va tekshiriladi, keyin asl
# fayl o'rniga qo'yiladi. Yarim yozilgan fayl qolmaydi.
function Write-Safely([string]$cmd, [string]$file, [int]$expBug, [int]$expDone) {
	$tmp = "$file.tmp.$PID"
	try {
		$new = Convert-Text $cmd ([IO.File]::ReadAllText($file, $Latin1))
		[IO.File]::WriteAllText($tmp, $new, $Latin1)
		$cnt = Get-Counts ([IO.File]::ReadAllText($tmp, $Latin1))
		if ($cnt[0] -ne $expBug -or $cnt[1] -ne $expDone) { Die "tekshiruvdan o'tmadi, asl fayl o'zgarmadi." }
		Move-Item -LiteralPath $tmp -Destination $file -Force
	} finally {
		if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
	}
}

function Get-Relative([string]$root, [string]$file) {
	return $file.Substring($root.Length).TrimStart('\', '/')
}

# --- 4. Bitta plagin papkasi bilan ishlash -----------------------------------
# Natija: 0 joyida, 2 o'zgartirildi (qayta ishga tushirish kerak), 3 xato bor (-Check).
function Invoke-Plugin([string]$dir) {
	$cfg = [IO.File]::ReadAllText((Join-Path $dir 'config.json'), $Latin1)
	$version = ''
	$vm = [regex]::Match($cfg, '"version"\s*:\s*"([^"]+)"')
	if ($vm.Success) { $version = $vm.Groups[1].Value }
	$shown = $version; if (-not $shown) { $shown = '?' }
	Say "Plagin:  $dir"
	Say "Versiya: $shown"

	$buggy = $null; $fixed = $null; $nBuggy = 0; $nFixed = 0; $nReaders = 0
	$files = Get-ChildItem -LiteralPath $dir -Recurse -File -Filter '*.js' | Sort-Object FullName
	foreach ($f in $files) {
		$text = [IO.File]::ReadAllText($f.FullName, $Latin1)
		if (-not $text.Contains('finish_reason')) { continue }
		$nReaders++
		$cnt = Get-Counts $text
		# Bitta faylda bittadan ortiq mos joy bo'lsa, taxmin qilmaymiz.
		if ($cnt[0] + $cnt[1] -gt 1) { Die "kutilmagan kod ($($cnt[0]) xatoli, $($cnt[1]) tuzatilgan joy): $($f.FullName)" }
		if ($cnt[0] -eq 1) { $buggy = $f.FullName; $nBuggy++ }
		if ($cnt[1] -eq 1) { $fixed = $f.FullName; $nFixed++ }
	}
	if ($nBuggy + $nFixed -gt 1) { Die "xato bir nechta faylda topildi, skript bunday versiyani bilmaydi." }

	if ($Mode -eq 'restore') {
		if ($nFixed -eq 0) { Say "Bu skript qo'ygan tuzatish topilmadi, hech narsa o'zgarmadi."; return 0 }
		Write-Safely 'revert' $fixed 1 0
		Say "Tuzatish bekor qilindi: $(Get-Relative $dir $fixed)"
		return 2
	}
	if ($nFixed -eq 1) { Say "Tuzatish allaqachon qo'yilgan, hech narsa qilish shart emas."; return 0 }
	if ($nBuggy -eq 0) {
		if ($nReaders -eq 0) {
			Say "Bu versiyada AI Chat'ning oqim kodi yo'q, demak xato ham yo'q. Hech narsa o'zgarmadi."
		} else {
			Say "Xatoli kod topilmadi (rasman tuzatilgan yoki kod o'zgargan), hech narsa o'zgarmadi."
		}
		return 0
	}

	Say "Xato topildi: $(Get-Relative $dir $buggy)"
	if ($Mode -eq 'check') { Say "Tuzatish uchun skriptni -Check siz ishga tushiring."; return 3 }

	# Tuzatishdan oldin butun plagin papkasining zaxirasi olinadi va o'qilishi
	# tekshiriladi. Zaxira olinmasa, plaginga tegilmaydi.
	try {
		New-Item -ItemType Directory -Force -Path $Backups | Out-Null
		Add-Type -AssemblyName System.IO.Compression.FileSystem
		$name = $version; if (-not $name) { $name = 'unknown' }
		$backup = Join-Path $Backups ("ai-plugin-$name-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + "-$PID.zip")
		[IO.Compression.ZipFile]::CreateFromDirectory($dir, $backup, [IO.Compression.CompressionLevel]::Optimal, $true)
		$zip = [IO.Compression.ZipFile]::OpenRead($backup)
		$entries = $zip.Entries.Count
		$zip.Dispose()
		if ($entries -lt 1) { throw "bo'sh zaxira" }
	} catch {
		Die "zaxira olinmadi, plagin o'zgarmadi. ($($_.Exception.Message))"
	}
	Say "Zaxira:  $backup"

	Write-Safely 'fix' $buggy 0 1
	Say "Tuzatildi."
	return 2
}

# --- 5. Hammasini bajarish ----------------------------------------------------
$result = 0
foreach ($d in $dirs) {
	$rc = Invoke-Plugin $d
	if ($rc -gt $result) { $result = $rc }
	Say ""
}

if ($result -eq 2) {
	Say "Endi hujjatlarni saqlab, ONLYOFFICE'ni to'liq yoping (barcha oynalar) va qayta oching."
	exit 0
}
if ($result -eq 3) { exit 3 }
exit 0
