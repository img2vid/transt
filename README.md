# Trans-T

Read documents, look up words, build a vocabulary list and export study sheets. Use Studio for translation projects and PDF for extracting text from PDFs.

## Download for Windows 10 or 11 (64-bit)

**[Download the Trans-T installer](https://github.com/img2vid/transt/releases/latest/download/Trans-T-Setup-x64.exe)**

Run **Trans-T-Setup-x64.exe**. Setup creates three shortcuts in the Start menu and offers an optional desktop shortcut.

- **Trans-T** opens the reading room in your default browser. Edge or Chrome is recommended.
- **Trans-T Studio** opens the translation editor.
- **Trans-T PDF** turns text PDFs into reading copies.

Studio and PDF use their own bundled Java 21 runtime. Setup installs for your Windows account. You can uninstall Trans-T through Windows Settings under Apps.

For the reader alone, [download Trans-T.exe](https://github.com/img2vid/transt/releases/latest/download/Trans-T.exe). Double-click it to open the reader without installing the desktop tools. It stores the reader files under `%LOCALAPPDATA%\Trans-T\Reader`.

The Windows executables are unsigned. [Releases](https://github.com/img2vid/transt/releases/latest) includes SHA-256 checksums. Use **Help & backup** before switching browsers or editions. Keep a copy of imported dictionaries separately.

## Run the reader from source

Open **Trans-T.html** in a current Chrome or Edge browser. No installation, account or Java is needed for the reader. Extract the ZIP first. Keep the reader in a stable location. Local file storage can depend on the browser, profile and file path.

## Read your first document

1. Try the two Spanish passages. Hover over niña, then click it and choose Save. The first document import replaces these samples.
2. Choose Dictionaries. Select a source code and a meaning language. English is en, Bengali is bn and Hindi is hi. The list contains 7,910 ISO language identifiers. A code does not guarantee a dictionary, specialised segmentation or a speech voice.
3. For immediate online help, enable Online hover in the inspector or Aa. This sends individual missing words to Wiktionary after a short pause. It is off by default. Click a word to try a manual lookup. A successful result can be edited and saved for exports. Network restrictions, ambiguous entries, case, inflections and differences between Wiktionary editions can prevent matches.
4. For offline lookup, use the individual Kaikki JSONL download or language page in Dictionaries. Download to disk, then choose Install with the matching source and en as target. Wait for the installed count before exporting. Some download links are retired or use different spellings. The combined English Wiktionary raw dump is another option. The importer filters by lang_code. Combined files can take a long time and require ample disk space. Use the English edition for English definitions. Some entries describe grammatical forms instead of giving a translation. Repeated headwords may replace earlier definitions.
5. For any language pair, import a UTF-8 TSV glossary with a word, one tab and its meaning per line, without headers. Try the files in Examples. Keep each language pair in its own file. Click Use for new files to change the default source and global meaning language. Apply to all files also reassigns sources. The built-in 16 starter lists are very small examples.
6. Add documents or paste a passage. Use Edit to reorder, rename or change individual source codes. Select a sentence and use Notes to add your own translation. The reader does not automatically translate whole sentences. Text is extracted without original formatting. Each input line is a segmentation boundary. For long books, work in chapters to limit memory use.
7. Use Export. Clear filters to include everything. A dash indicates an unresolved word. PDF uses the browser print dialog and Save as PDF. Install fonts for the scripts you read. Review line breaks and complex scripts in print preview.
8. Under Help & backup save a JSON copy before clearing data, moving the reader or changing browser. Restore replaces the current collection. Keep imported dictionary files separately. Avoid editing the same workspace in several tabs.

## Studio and PDF

On Windows, use the Start menu shortcuts after installation. For the source ZIP, install 64-bit Java 21 with desktop support on your system path. The precompiled classes and original dependency jars are included. On Windows run Studio.bat or PDF.bat. On Linux run sh Studio.sh or sh PDF.sh. On macOS these shell scripts require a suitable Java desktop environment. Launchers use relative paths within the extracted folder.

Studio opens the modified OmegaT translation editor. Open a local project and use Tools → Trans-T • Send project to reader. Save a .trans file and drop it into the reader. Each project file retains its segment order and existing translations. Inline tags can remain. This is a one-way reading copy. The reader does not change the original project. Some upstream branding and menus remain. Use a separate copy of important projects and only open trusted files.

PDF accepts one or more text PDFs and creates a .trans file. Set the reader's source before dropping it in. No OCR. Some PDF font encodings, especially complex scripts, can return wrong characters even if the page looks correct. Prefer original DOCX, EPUB or UTF-8 text in those cases. Scans require separate OCR.

## Source and checks

This is an independent modification of the supplied OmegaT 5.8.0 Beta source distribution dated 16 December 2026 for the Trans-T changes. The reader source is the self-contained HTML. Studio changes are in MainWindow.java, MainWindowMenu.java and org/omegat/TransT.java. Original reference materials remain in OmegaT-README.md, docs and release. The original Gradle configuration is retained for reference and does not package the reader. Use build.sh with JDK 21 to rebuild the classes, or build.bat on Windows. Run node check.cjs with Node 24 for the reader logic checks. An optional output path writes a sample DOCX.

### Build the Windows installer

Use PowerShell 7 on Windows x64 with a full JDK 21 on PATH, an x64 Java 21 runtime, .NET Framework 4.8 and Inno Setup 6. Give the build script the path to the runtime folder containing `bin\javaw.exe`.

```powershell
.\packaging\windows\build.ps1 -RuntimeHome 'C:\path\to\jdk-21-jre'
```

The two executables appear in `dist`. [GitHub Actions](https://github.com/img2vid/transt/actions/workflows/windows-release.yml) rebuilds the desktop tools from source on pushes to `main`. It checks the reader, installs the package, tests the browser and bundled desktop tools, uninstalls the package and publishes both executables with checksums.

## Credits

Trans-T code is distributed under GPL v3 or later, without warranty. See release/OmegaT-license.txt, release/contributors.txt and lib/licenses. The ISO language names were adapted from Debian iso-codes under LGPL 2.1 or later. See ISO-CODES-NOTICE.txt and LGPL-2.1.txt. Third-party dictionaries are downloaded separately and retain their own terms. Credit Wiktionary contributors and the relevant entry pages for reused definitions. Kaikki.org uses Wiktextract by Tatu Ylonen and contributors. See https://kaikki.org/dictionary/rawdata.html and https://creativecommons.org/licenses/by-sa/4.0/. Retain source and licence information when sharing adapted material.
