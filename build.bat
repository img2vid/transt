@echo off
cd /d "%~dp0"
if not exist classes mkdir classes
java -cp "lib/provided/*" Compile.java --release 17 -proc:none -encoding UTF-8 -d classes @files
exit /b %errorlevel%
