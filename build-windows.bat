@echo off
cd /d "%~dp0"
py -3.12 -m venv .venv || exit /b 1
.venv\Scripts\python.exe -m pip install -r requirements-build.txt || exit /b 1
.venv\Scripts\python.exe -m unittest discover -s tests -v || exit /b 1
.venv\Scripts\python.exe -m PyInstaller --clean --noconfirm --onefile --windowed --name Trans-T app.py || exit /b 1
echo Executable: dist\Trans-T.exe
