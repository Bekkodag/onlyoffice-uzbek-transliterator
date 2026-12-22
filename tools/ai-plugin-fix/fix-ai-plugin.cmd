@echo off
rem ONLYOFFICE AI plaginini tuzatish (Windows). Ikki marta bosing.
rem Faqat tekshirish:  fix-ai-plugin.cmd -Check     Bekor qilish:  fix-ai-plugin.cmd -Restore
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0fix-ai-plugin.ps1" %*
set "RC=%ERRORLEVEL%"
echo.
if "%~1"=="" pause
exit /b %RC%
