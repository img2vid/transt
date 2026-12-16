<div align="center">

<img src="branding/logo.jpg" alt="Trans-T logo" width="112">

# Trans-T Suite

**Read in one language. Take notes in another. Keep what you learn.**

Now a full desktop document language suite: **1,169 registered features** across reading, translation, language learning, Bible study, text analysis and printing — still one offline file with no account and no network access. Open the **Feature Centre** in the sidebar to search every feature and run it.

[Download the Windows installer](https://github.com/img2vid/transt/releases/latest/download/Trans-T-Setup-x64.exe) · [Get the standalone reader](https://github.com/img2vid/transt/releases/latest/download/Trans-T.exe) · [All releases](https://github.com/img2vid/transt/releases)

Free and open source · Offline reading · No account required

</div>

---

Imagine learning the French word **maison** today. You save **house** beside it, finish the story and remove the file. Next week you open a different French book. Trans-T already remembers what *maison* means. Your notes from the first story are still in your notebook too.

Trans-T works with stories, textbooks, articles, translation projects and the Bible. You supply the texts and decide what each expression means.

## Start reading in a minute

| Choose a download | What you get |
| --- | --- |
| [**Full installer**](https://github.com/img2vid/transt/releases/latest/download/Trans-T-Setup-x64.exe) | The independent desktop reader with SQLite storage and text-PDF import. Run setup and open **Trans-T** from the Start menu. |
| [**Standalone reader**](https://github.com/img2vid/transt/releases/latest/download/Trans-T.exe) | Double-click to open the same desktop reader without installation. Includes Bible mode, flashcards and both interlinear views. |

Both downloads are for **64-bit Windows 10 and 11**. They include .NET and use the Microsoft Edge WebView2 Runtime (usually installed on Windows 11). If missing, install the [official WebView2 Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/). No Java is required. The executables are unsigned. Verify them using the checksums on the [release page](https://github.com/img2vid/transt/releases/latest).

1. Open **Languages & glossaries**. Choose the language you read and the language you want to write meanings in. Try French (`fr`) and Bengali (`bn`).
2. Choose **Paste text** or **Add documents**. Try a passage, a Word document or an EPUB book. Your first import replaces the sample stories.
3. Click a word, type its meaning and choose **Save**. Turn on **Word meanings** to see definitions directly below the words.
4. Choose **Notes** to add a sentence translation, a reminder or a question. Open **Notebook** to find it again, even after removing the document.

> **Your notes belong to your library.** Removing one document or clearing the reading room keeps your vocabulary, notes and translations. A matching sentence in the same language pair brings the note back. Change the meaning language and you get a separate set of entries.

## Choose exactly what to learn

Click a whole word or drag over **any characters**. On a touch screen, adjust the selection handles and tap **Define selection**.

| Text | You can save |
| --- | --- |
| 東京大学 | `東京大学`, `京大` and `学` as separate, overlapping entries |
| 我喜欢学习中文。 | `欢学`, even if the reader splits it between two words |
| understanding | `stand` within a longer word |
| alphabet soup | `bet so` across a space |

Whole words ignore capitalisation. Dragged selections preserve case, punctuation and spaces. Hover over any component of an overlapping expression to see all saved component and full-expression meanings. The reading glosses, word-meaning interlinear view and exported reading copies also retain them. Click an overlap and choose **Also here** to switch entries. You can add an example, a favourite star and tags such as *travel* or *grammar*.

## Read the Catholic Bible in several languages

**Bible mode** has 46 Old Testament and 27 New Testament titles. Choose a book, chapter and verse, or open **Bible tools** and enter a reference such as `John 3:16`. You can bookmark a reference or write notes before adding the text.

The reader includes the reference list. **You paste your own Bible texts.** Each language has the same 73 books. French, Chinese, Tamil and other languages can all be stored together.

1. Open **Bible mode** and choose a passage. Select **Paste verses** and set the Bible language.
2. Choose the format that matches your text. You can paste numbered verses, a chapter, a book or a whole Bible. Preview the first and last references before saving. Existing verses are kept unless you choose to replace them.
3. Repeat with another language. Open **Interlinear Bibles**, tick the languages, move them into the order you want and choose **Stack verses**. Remove an unwanted language from the list and apply the change; its verse text, vocabulary and notes remain available when you add it again.
4. Select a word in any language to save a meaning. The selected line determines the source language. Choose the language for your meanings from the language-pair button.

| View | What appears on the page |
| --- | --- |
| **Interlinear Bibles** | The complete French verse, followed by the Chinese verse, then the Tamil verse, or any other order you choose. A missing verse leaves a labelled gap. |
| **Word meanings** | Each word or saved selection with its meaning underneath. A dash marks a missing meaning. This also works in ordinary documents. |
| **Both together** | The same verse in several languages, with your word meanings underneath each line. |

<details>
<summary><strong>How to paste many verses at once</strong></summary>

- **One chapter** can have one verse per line or a verse number followed by a space and the text.
- **One book** accepts a chapter and verse such as `3:16` followed by a space and the text. Choose the book first. The text itself can use any script.
- **Many books** accepts a full reference such as `John 3:16` or `50 3:16` followed by the text. Book numbers run from Genesis (1) to Revelation (73). You can also import a UTF-8 file with four tab-separated columns for book, chapter, verse and text.
- **In order** assigns one verse to each line. Remove headings and leave blank lines for missing verses. Use references when your edition numbers passages differently.

The default numbering follows the New American Bible, Revised Edition. Esther includes A–F and Daniel includes chapters 13 and 14. Use **Bible tools → Additional verse numbers** if your edition has extra references. Stacking uses matching reference numbers. Check passages when editions divide verses differently.

</details>

## Take your learning with you

Open **Help & backup** to export portable backups. If upgrading from the old browser reader, export both a workspace `.json` and a database `.ttdb` from your original browser and original `Trans-T.html` location before clearing browser data. In the desktop reader restore the workspace first, then restore databases to include imported glossaries. The old browser data is not automatically read or deleted.

| What you want to keep | Choose |
| --- | --- |
| All language pairs, meanings, notes and earlier versions, flashcard progress, bookmarks, reading progress, settings and imported glossaries, **without the books** | **Back up databases**. Keep the `.ttdb` file. |
| A single language pair, including vocabulary and notes | **My languages → Back up pair** |
| Your documents and pasted Bible verses as well as personal study data | **Back up workspace**. Keep a database backup too for imported glossaries. |
| Just the Bible text for one language | **Bible tools → Export verse text** |

**Restore databases** merges the saved records. It keeps existing meanings and leaves your books in place. On a new computer, restore the database and add your original texts separately. The database file includes the sentences you annotated and examples you saved. Keep it private if your notes contain personal information.

Desktop data is stored in `%LOCALAPPDATA%\Trans-T\Data\study.sqlite3`, separate from the WebView profile. Installed and standalone desktop editions share it. SQLite transactions use full synchronous durability and daily snapshots are stored in `Data\Backups` (seven retained; Help & backup can create an extra snapshot). Clearing browser cookies or reinstalling the reader does not remove the data folder. Uninstall leaves it intact. Keep portable backups on another drive too. The optional browser-only edition still uses IndexedDB. There is no cloud sync.

## Study Centre

Open **Study Centre** from the sidebar to search 291 tools and controls: reading filters, vocabulary and notebook audits, Bible coverage reports, export presets, accessibility options, navigation commands, batch reading markers, named reading orders and a text workbench with 100 transformations. Reports can be filtered and exported as TSV or JSON. Changes to the original study records require explicit actions; workbench transformations only edit a copy.

## Feature Centre and language toolkit

The **Feature Centre** (sidebar, or press **Z**) lists every registered feature with a searchable catalogue and one-click Run buttons, and can export the whole index as TSV. The **Language toolkit** gathers the resource tools:

- **Language browser** with 231 languages (native names, scripts, direction) and one-click language switching
- **Numeral converter** across 19 digit systems, in both directions
- **Punctuation profiles** for 15 scripts with workbench quote conversion
- **Intl playground**: segmenter counts, collation order, plural rules, list formatting, calendar names, number/currency/relative-time formats — all offline from the platform database
- **Script detector**, **direction tester** and per-language profiles with case rules

**Text workbench** (100 transformations, with undo) covers case, Unicode normalisation, whitespace, line surgery, punctuation, transliteration (Russian ISO-9, Greek, Japanese Hepburn, Korean RR, Devanagari, Arabic, Hebrew) and encodings (HTML, URL, Base64, codepoints).

**Bible tools** add 12 reading plans with tick-off progress (whole Bible, chronological, Gospels, Psalms, Proverbs, Advent, Lent, custom pace), a Psalm numbering converter (NABRE ↔ Hebrew), verse comparison between languages, verse-of-the-day, alignment checks and verse statistics.

**Study extras**: 18 flashcard modes (forward, reverse, mixed, multiple choice, typing, cloze, hardest-first, speed round…) with accuracy tracking, 22 vocabulary operations, 16 notebook operations, 12 printable practice generators (word search, bingo, matching, gap-fill, dictation, jumbled words, quiz with key, cut-out cards…), 22 search and concordance tools (KWIC, collocations), 26 document operations, 16 study-data operations, 18 converters and importers (parallel aligner, CSV/JSONL corpus import), 12 print layouts, 15 accessibility tools and 57 keyboard shortcuts (press **?** for the overlay).

**Appearance**: 36 themes (including Nord, Solarized, Dracula, Gruvbox, high-contrast, dyslexia-friendly, large-print and e-ink), 24 typefaces, reading-column width, glossary size and 12 extra reader toggles.

## More ways to study

- **My languages** shows vocabulary, notes and unlearnt cards for each pair. Back up or permanently delete a pair with an explicit confirmation; book text and other pairs are retained.
- **Flashcards** are manually revised, grouped by language pair, with no spaced repetition or due dates. Revise all cards, learnt cards, unlearnt cards or favourites, move backward or forward, and mark individual cards learnt or unlearnt. Reset an entire pair or all pairs after confirmation without deleting meanings.
- **Notebook** lets you search tags, find notes from removed books and recover earlier versions. **Vocabulary** lets you sort by frequency and export matching entries.
- **Export** produces printable sheets, Word documents, HTML, plain text and bilingual spreadsheets. To make a PDF, choose **PDF / Print** and select **Save as PDF**.
- **Local glossaries** can supply meanings you already have. Import a UTF-8 file with one term, a tab and a meaning on each line. See [Examples](Examples). The reader includes small starter lists. It does not fetch definitions or generate translations.

**Keyboard shortcuts** · ↑ and ↓ move through the text · **N** notes · **B** bookmark · **U** next unread · **I** word meanings · **/** search · **C** copy · **E** export · **S** Study Centre · **Z** Feature Centre · **W** toolkit · **Y** cycle theme · **1–9** jump to line · **+/-** text size · **?** all 57 shortcuts

[Explore the full feature list](Features.md) · [Machine-readable feature index (1,169 entries)](FEATURE-INDEX.md)

<details>
<summary><strong>Other platforms and legacy migration</strong></summary>

To use the reader on another system, extract the [source archive](https://github.com/img2vid/transt/archive/refs/heads/main.zip) and open **Trans-T.html** in a current Chrome or Edge browser. Keep the file in a stable location. The reader needs no Java installation.

The desktop reader imports existing `.trans` files and PDFs containing selectable text directly; scanned pages need OCR first. The old Java-based Studio, its dependencies and duplicate documentation are no longer part of the active source tree or the installer. For historical source and older utilities, see the [legacy source snapshot](https://github.com/img2vid/transt/tree/573559998266095b5dd706015450b31a9573a72f) and [previous releases](https://github.com/img2vid/transt/releases). If upgrading an old installation, back up both the workspace and databases before uninstalling it, then install the new reader and restore the backups. The SQLite data folder is separate from the installation directory.

</details>

<details>
<summary><strong>Build, tests and credits</strong></summary>

The reader lives in `Trans-T.html` with its logo in `branding/`. Run `node check.cjs` using Node 24. An optional output path writes a sample DOCX. The active repository contains the reader, Windows desktop host, installer, tests, examples and licence notices; no precompiled Java classes or bundled dependency jars are tracked.

On Windows x64, use PowerShell 7, .NET 10 SDK, WebView2 Runtime and Inno Setup 6. The native desktop host uses WebView2, Microsoft.Data.Sqlite and PdfPig. Package notices are generated during the build.

```powershell
.\packaging\windows\build.ps1
```

[GitHub Actions](https://github.com/img2vid/transt/actions/workflows/windows-release.yml) builds, installs, tests and uninstalls the applications before publishing both executables and verifying their checksums.

Trans-T originated as an independent modification of OmegaT 5.8.0 Beta and is distributed under [GPL v3 or later](release/OmegaT-license.txt) without warranty. See [historical contributors](release/contributors.txt) and the [legacy source and third-party licence notices](https://github.com/img2vid/transt/tree/573559998266095b5dd706015450b31a9573a72f/lib/licenses). Current desktop dependency notices are generated at build time and shipped with the release. Language names are adapted from Debian iso-codes under LGPL 2.1 or later. See [ISO-CODES-NOTICE.txt](ISO-CODES-NOTICE.txt) and [LGPL-2.1.txt](LGPL-2.1.txt).

Bible titles follow the [USCCB book list](https://bible.usccb.org/bible). Chapter limits were checked against Felix Just, S.J.’s [Old Testament](https://liturgy.catholic-resources.org/Bible/OT-Statistics-NABRE.htm) and [New Testament](https://catholic-resources.org/Bible/NT-Statistics-Greek.htm) statistics, including the NAB differences. The index uses the highest reference number, so some editions skip individual numbers. No Bible translation is bundled.

Keep original source and licence details when sharing imported definitions. For material derived from Wiktionary, credit its contributors and the original entries and retain the [CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).

</details>
