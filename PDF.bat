@echo off
cd /d "%~dp0"
setlocal
set "TRANS_T_JAVA=java"
if exist "runtime\bin\java.exe" set "TRANS_T_JAVA=runtime\bin\java.exe"
"%TRANS_T_JAVA%" -cp "classes;src;lib/provided/*" org.omegat.TransT
if errorlevel 1 pause
