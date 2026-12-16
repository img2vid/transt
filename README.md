# Trans-T

A lightweight, free, open-source computer-assisted translation (CAT) editor for Windows. Work on multilingual text documents offline, reuse earlier translations and export your finished work. No Java, JDK, JRE, Gradle, GPU or online account is required.

[Download Trans-T for Windows](https://github.com/img2vid/transt/releases/latest)

## Getting started
Download **Trans-T.exe** from Releases and double-click it. Python and Tk are bundled; you do not need to install them. The EXE is unsigned and Windows may display a SmartScreen warning. Check the SHA-256 checksum before running. The program assists manual translation; it does not automatically translate documents.

- Import UTF-8 TXT documents and select source/target language codes.
- Translate one segment at a time; confirm with Ctrl+Enter.
- Reuse exact and fuzzy translation memory matches.
- Import and export TMX translation memories.
- Save and reopen .catproj projects; export translated text with its original boundary whitespace and line breaks.
- Works offline with Unicode text.

## Building
On Windows x64, install Python 3.12 with Tk and run build-windows.bat. The output is dist/Trans-T.exe. GitHub Actions automatically tests and builds on Windows and publishes the executable, checksum and notices to Releases for main pushes, version tags and manual workflow runs. Internet is required for downloading build dependencies, not for using Trans-T.

## Scope
An independent Python/Tkinter implementation inspired by CAT tools, not a fork or full port of OmegaT. No OmegaT code or assets are included. TXT only; no DOCX, ODT, XLIFF, HTML, complex inline tags, SRX rules, glossary, team collaboration or machine translation yet. Segmentation uses punctuation and newlines; TMX supports plain text and exact language codes. Imported memory lasts for the current project session unless exported to TMX. Fuzzy matching is intended for modest memories.

## Tests
`python -m unittest discover -s tests -v`

## Licence
GPL-3.0-or-later. See LICENSE. Third-party components (Python, Tcl/Tk and PyInstaller) have their own licences. See THIRD_PARTY.md and the release notices. Trans-T is not affiliated with OmegaT.
