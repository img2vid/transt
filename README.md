# Trans-T

Select any characters in a document, add your own meanings and export study sheets. The reading room works offline with saved vocabulary and local glossaries. It makes no online dictionary or pronunciation requests. Use Studio for translation projects and PDF to extract text from PDFs.

## Download for Windows 10 or 11 (64-bit)

**[Download the Trans-T installer](https://github.com/img2vid/transt/releases/latest/download/Trans-T-Setup-x64.exe)**

Run **Trans-T-Setup-x64.exe**. Setup creates three shortcuts in the Start menu and offers an optional desktop shortcut.

- **Trans-T** opens the reading room in your default browser. Edge or Chrome is recommended.
- **Trans-T Studio** opens the translation editor.
- **Trans-T PDF** turns text PDFs into reading copies.

Studio and PDF use their own bundled Java 21 runtime. Setup installs for your Windows account. You can uninstall Trans-T through Windows Settings under Apps.

For the reader alone, [download Trans-T.exe](https://github.com/img2vid/transt/releases/latest/download/Trans-T.exe). Double-click it to open the reader without installing the desktop tools. It stores the reader files under `%LOCALAPPDATA%\Trans-T\Reader`.

The Windows executables are unsigned. [Releases](https://github.com/img2vid/transt/releases/latest) includes SHA-256 checksums. Use **Help & backup** before switching browsers or editions. Keep a copy of imported glossaries separately.

## Run the reader from source

Open **Trans-T.html** in a current Chrome or Edge browser. No installation, account or Java is needed for the reader. Extract the ZIP first. Keep the reader in a stable location. Local file storage can depend on the browser, profile and file path.

## Save a meaning

1. Choose **Languages & glossaries**. Set the source language and the language for your meanings. For example, use `zh` for Chinese, `ja` for Japanese, `bn` for Bengali or `en` for English. **Use for new files** changes the default source and the collection's meaning language. **Apply to all files** also changes the source of existing documents.
2. Choose **Paste text** or **Add documents**. The first import replaces the two Spanish samples. Use **Edit** to change the language of an individual document.
3. Drag over any characters in the source. On a touch screen, adjust the selection handles and tap **Define selection**. You can also type or paste text using **Vocabulary → Enter text**.
4. Check the selected text in the **Meaning** panel, type your definition and choose **Save**. Hover over a saved range to see its meaning, or click to edit it. **Reset** removes that entry.

| Passage | Selection | What you can save |
| --- | --- | --- |
| 我喜**欢学**习中文。 | 欢学 | The end of 喜欢 and the start of 学习 |
| 東京大学で日本**語**を学ぶ。 | 語 | A single character inside 日本語 |
| 東京大学 | 東京大学 and 京大 | Two overlapping entries. Click the overlap and choose **Also here** to switch between them. |
| alpha**bet so**up | `bet so` | Part of each word and the space between them |

Dragging saves an exact, case-sensitive sequence, including spaces and punctuation. It matches inside longer words throughout documents with the same source and meaning languages. A selection spanning consecutive sentences in one document uses a newline between sentences. Sentence numbers, translations and notes stay out of the selection.

A single click still selects a whole word. These entries keep the original case-insensitive matching. Existing vocabulary and backups continue to work. Exact selections and whole words can have separate meanings.

## Study and back up your work

- **Languages & glossaries** includes small starter lists and accepts local files. For a UTF-8 TSV glossary, put a term, one tab and its meaning on each line without a header. Keep each language pair in a separate file. Try the files in **Examples**. Local JSONL files with English glosses and gzip-compressed glossaries are also supported.
- **Aa** can show meanings beneath sentences. **Saved terms** filters the reading room. Use **Notes** to add a sentence translation. The reader extracts plain text. For long books, work in chapters to limit memory use.
- **Export** follows the current filters. Clear them to include everything. A dash marks a missing meaning. For PDF, use the print dialog and choose **Save as PDF**. Check line breaks and fonts in print preview.
- **Help & backup** saves a JSON copy of your documents, notes and vocabulary. Back up before moving the reader, clearing data or changing browsers. Restore replaces the collection. Keep original glossary files separately. Avoid editing the same workspace in several tabs.

## Studio and PDF

On Windows, use the Start menu shortcuts after installation. For the source ZIP, install 64-bit Java 21 with desktop support on your system path. The precompiled classes and original dependency jars are included. On Windows run Studio.bat or PDF.bat. On Linux run sh Studio.sh or sh PDF.sh. On macOS these shell scripts require a suitable Java desktop environment. Launchers use relative paths within the extracted folder.

Studio opens the modified OmegaT translation editor. For spell checking, choose a local folder with matching .aff and .dic files in Preferences. Studio also supports local project dictionaries. Open a local project and use Tools → Trans-T • Send project to reader. Save a .trans file and drop it into the reader. Each project file retains its segment order and existing translations. Inline tags can remain. This is a one-way reading copy. The reader does not change the original project. Some upstream branding and menus remain. Use a separate copy of important projects and only open trusted files.

PDF accepts one or more text PDFs and creates a .trans file. Set the reader's source before dropping it in. No OCR. Some PDF font encodings, especially complex scripts, can return wrong characters even if the page looks correct. Prefer original DOCX, EPUB or UTF-8 text in those cases. Scans require separate OCR.

## Source and checks

This is an independent modification of the supplied OmegaT 5.8.0 Beta source distribution dated 16 December 2026 for the Trans-T changes. The reader source is the self-contained HTML. Studio includes the Trans-T project bridge and local dictionary settings. Original reference materials remain in OmegaT-README.md, docs and release. The original Gradle configuration is retained for reference and does not package the reader. Use build.sh with JDK 21 to rebuild the classes, or build.bat on Windows. Run node check.cjs with Node 24 for the reader logic checks. An optional output path writes a sample DOCX.

### Build the Windows installer

Use PowerShell 7 on Windows x64 with a full JDK 21 on PATH, an x64 Java 21 runtime, .NET Framework 4.8 and Inno Setup 6. Give the build script the path to the runtime folder containing `bin\javaw.exe`.

```powershell
.\packaging\windows\build.ps1 -RuntimeHome 'C:\path\to\jdk-21-jre'
```

The two executables appear in `dist`. [GitHub Actions](https://github.com/img2vid/transt/actions/workflows/windows-release.yml) rebuilds the desktop tools from source on pushes to `main`. It checks the reader, installs the package, tests the browser and bundled desktop tools, uninstalls the package and publishes both executables with checksums.

## Credits

Trans-T code is distributed under GPL v3 or later, without warranty. See release/OmegaT-license.txt, release/contributors.txt and lib/licenses. The ISO language names were adapted from Debian iso-codes under LGPL 2.1 or later. See ISO-CODES-NOTICE.txt and LGPL-2.1.txt. Keep the source and licence information when sharing imported definitions. For material derived from Wiktionary, credit its contributors and the original entries, and retain the [CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).
