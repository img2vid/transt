// Run against the file that Windows setup installed, using an isolated browser profile.
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

// Use the browser's Selection API, crossing the reader's word spans. Reverse
// selections use the same path as a right-to-left drag or touch adjustment.
async function selectText(page, sentence, text, backwards = false) {
  await sentence.evaluate((el, {text, backwards}) => {
    const start = el.textContent.indexOf(text)
    if (start < 0) throw Error('Missing source text ' + text)
    function point(offset) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (offset <= node.length) return [node, offset]
        offset -= node.length
      }
      throw Error('Invalid selection offset')
    }
    const a = point(start), b = point(start + text.length)
    window.getSelection().setBaseAndExtent(...(backwards ? b : a), ...(backwards ? a : b))
  }, {text, backwards})
  await page.locator('#inspectText').click()
  assert.equal(await page.locator('#side h2').textContent(), text)
}

async function saveMeaning(page, meaning) {
  await page.locator('#meaning').fill(meaning)
  await page.locator('#side button.primary').click()
  assert.equal(await page.locator('#savedState').textContent(), 'Saved in vocabulary')
}

// Mouse events must not replace the selection with the word under the pointer.
async function dragAcrossWords(page, sentence) {
  await sentence.scrollIntoViewIfNeeded()
  const [a, b] = await sentence.evaluate(el => {
    function caret(word, offset) {
      const range = document.createRange()
      range.setStart(word.firstChild, offset)
      range.collapse(true)
      const box = range.getBoundingClientRect()
      return {x: box.x, y: box.y + box.height / 2}
    }
    const [first, second] = el.querySelectorAll('.word')
    return [caret(first, 5), caret(second, 2)]
  })
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(b.x, b.y, {steps: 12})
  await page.mouse.up()
  assert.equal(await page.locator('#side h2').textContent(), 'bet so')
}

async function checkBulkVocabulary(page) {
  const original = await page.evaluate(() => [S.src, S.target, S.docs.length])
  await page.click('#bulkOpen')
  await page.fill('#bulkFrom', 'bn')
  await page.fill('#bulkTo', 'fr')
  await page.fill('#bulkPaste', 'সূর্য → soleil\nঅজানা\nনদী<tab>rivière')
  await page.setInputFiles('#bulkFiles', [
    {name: 'terms.tsv', mimeType: 'text/plain', buffer: Buffer.from('word\tmeaning\nনীল\tbleu\nসূর্য\tsoleil')},
    {name: 'terms.csv', mimeType: 'text/csv', buffer: Buffer.from('term,meaning\nবই,"livre, ouvrage"')}
  ])
  await page.click('#bulkPreview')
  await page.locator('#bulkReview').waitFor()
  assert.match(await page.innerText('#bulkCount'), /4 new .*1 skipped .*1 repeated/)
  assert.equal(await page.evaluate(() => !!S.words['bn|fr|সূর্য']), false)
  await page.locator('#bulkList .bulkRow').filter({hasText:'অজানা'}).getByText('Edit').click()
  await page.fill('#bulkEditMeaning','inconnu')
  await page.click('#bulkApplyEdit')
  await page.getByRole('checkbox',{name:'Include নদী'}).click()
  assert.equal(await page.innerText('#bulkSave'), 'Import 4 entries')
  await page.click('#bulkSave')
  await page.click('#bulkView')
  assert.equal(await page.inputValue('#pairFilter'), 'bn|fr')
  assert.match(await page.innerText('#list'), /livre, ouvrage/)
  await page.reload()
  await page.waitForFunction(() => !!S.words['bn|fr|সূর্য'])
  assert.deepEqual(await page.evaluate(() => [S.src, S.target, S.docs.length]), original)
  assert.equal(await page.evaluate(() => S.words['bn|fr|অজানা'].m), 'inconnu')
  assert.equal(await page.evaluate(() => !!S.words['bn|fr|নদী']), false)
  assert.equal(await page.evaluate(() => TT_deck('bn|fr').length), 4)

  // Real DOM parsing of tables and zipped Office data in the installed reader.
  let extracted = await page.evaluate(async () => {
    const opts=bulkOptions({l:'bn',t:'fr'})
    const sample = [
      new File([zip({'word/document.xml':'<w:document xmlns:w="urn:word"><w:body><w:tbl><w:tr><w:tc><w:p><w:r><w:t>বই</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>livre</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>'})], 'table.docx'),
      new File([zip({'xl/sharedStrings.xml':'<sst><si><t>বই</t></si></sst>','xl/worksheets/sheet1.xml':'<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>livre</t></is></c></row></sheetData></worksheet>'})], 'book.xlsx'),
      new File(['<table><tr><td>বই</td><td>livre</td></tr></table>'], 'book.html'),
      new File(['<vocabulary><entry term="বই" meaning="livre"/></vocabulary>'], 'book.xml')
    ]
    return Promise.all(sample.map(async f => (await bulkFile(f,opts,{left:bulkMaxBytes})).map(r=>[r.w,r.m])))
  })
  for(const records of extracted) assert.deepEqual(records, [['বই','livre']])
  console.log('Bulk preview, edits, duplicate handling, saved vocabulary, flashcards and table imports passed.')
}

// Tiny, deterministic PDF with a distinct marker on every page. No fonts or
// test documents are fetched when the installed browser test runs offline.
function sampleBookPDF(count) {
  const objects=['', '<< /Type /Catalog /Pages 2 0 R >>','',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  const kids=[]
  for(let i=1;i<=count;i++) {
    const page=objects.length
    const stream='BT /F1 12 Tf 50 710 Td (Soleil soleil page'+i+') Tj ET\n'
    kids.push(page+' 0 R')
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 3 0 R >> >> /Contents '+(page+1)+' 0 R >>')
    objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
  }
  objects[2]='<< /Type /Pages /Count '+count+' /Kids ['+kids.join(' ')+'] >>'
  let pdf='%PDF-1.4\n',xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n'
  for(let i=1;i<objects.length;i++){
    xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n'
    pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n'
  }
  return Buffer.from(pdf+xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n','ascii')
}
async function checkBookWords(page) {
  await page.click('#bookOpen')
  await page.fill('#bulkFrom','fr')
  await page.fill('#bulkTo','de')
  await page.setInputFiles('#bulkFiles',{name:'Livre.pdf',mimeType:'application/pdf',buffer:sampleBookPDF(300)})
  await page.click('#bulkPreview')
  await page.waitForFunction(()=>document.getElementById('bookCoverage') || document.getElementById('bulkInputError')?.textContent,null,{timeout:60000})
  assert.equal(await page.textContent('#bulkInputError'),'')
  assert.match(await page.innerText('#bookCoverage'),/301 unique words/)
  assert.match(await page.innerText('#bookRows'),/× 600/)
  await page.fill('#bookRows textarea[aria-label="Meaning for Soleil"]','Sonne')
  await page.click('#bookBatch summary')
  await page.fill('#bookPairs','page300\tletzte\nsoleil: wrong\noutside: unrelated')
  await page.click('#bookApplyPairs')
  assert.match(await page.textContent('#bookMessage'),/1 filled .*1 already defined .*1 outside/)
  const [sheet]=await Promise.all([page.waitForEvent('download'),page.click('#bookMissingTsv')])
  const lines=require('node:fs').readFileSync(await sheet.path(),'utf8').trim().split(/\r?\n/)
  assert.equal(lines.length,300)
  assert(!lines.some(line=>/^(soleil|page300)\t/i.test(line)))
  await page.click('#bookSave')
  await page.waitForFunction(()=>document.getElementById('bookMessage')?.textContent.startsWith('Saved '))
  await page.reload()
  await page.waitForFunction(()=>!!S.words['fr|de|page300'])
  assert.equal(await page.evaluate(()=>S.words['fr|de|soleil'].m),'Sonne')
  assert.equal(await page.evaluate(()=>S.words['fr|de|page300'].m),'letzte')
  assert.equal(await page.evaluate(()=>!!S.words['fr|de|outside']),false)
  // Every Word paragraph and every item in the EPUB spine, not just the
  // first visible screen. Split text runs and encoded paths must survive.
  const result=await page.evaluate(async()=>{
    const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
    const docs=[],refs=[],spine=[],epub={'META-INF/container.xml':'<container><rootfiles><rootfile full-path="OPS/content.opf"/></rootfiles></container>'}
    for(let i=1;i<=300;i++){
      docs.push('<w:p><w:r><w:t>So</w:t></w:r><w:r><w:t>leil page'+i+'</w:t><w:br w:type="page"/></w:r></w:p>')
      refs.push('<item id="s'+i+'" href="Part%20'+i+'.xhtml#title" media-type="application/xhtml+xml"/>')
      spine.push('<itemref idref="s'+i+'"/>')
      epub['OPS/Part '+i+'.xhtml']='<html><head><title>Ignore</title></head><body><p>So<em>leil</em> page'+i+'</p></body></html>'
    }
    epub['OPS/content.opf']='<package><manifest>'+refs.join('')+'</manifest><spine>'+spine.join('')+'</spine></package>'
    const word={'word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+docs.join('')+'</w:body></w:document>'}
    const o=bulkOptions({l:'fr',t:'de',format:'tokens'})
    const book=await extractBookWords({files:[new File([zip(word)],'book.docx'),new File([zip(epub)],'book.epub')]},o)
    return [book.total,book.map.size,book.map.get('fr|de|soleil').count,book.map.get('fr|de|page300').count,bookPlan(book,o,true).changes.size]
  })
  assert.deepEqual(result,[1200,301,600,2,0])
  console.log('300-page PDF, DOCX and 300-section EPUB, worksheet, bulk matching and repeated scans passed offline.')
}

async function main() {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    const page = await browser.newPage({viewport: {width: 1366, height: 768}})
    const errors = []
    let expectedConfirmation = null
    const confirmations = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('dialog', async dialog => {
      if (dialog.type() === 'confirm' && expectedConfirmation && dialog.message().startsWith(expectedConfirmation.prefix)) {
        const expected = expectedConfirmation
        expectedConfirmation = null
        confirmations.push(dialog.message())
        return expected.accept ? dialog.accept() : dialog.dismiss()
      }
      if (dialog.type() === 'confirm' && dialog.message().startsWith('Remove all documents')) return dialog.accept()
      errors.push(dialog.message())
      await dialog.dismiss()
    })
    page.on('request', request => {
      if (/^https?:/i.test(request.url())) errors.push('Unexpected network request ' + request.url())
    })
    await page.context().setOffline(true)
    page.setDefaultTimeout(15000)
    await page.goto(pathToFileURL(process.argv[2]).href)
    const sentences = page.locator('#page .row')
    await sentences.first().waitFor()
    assert.equal(await sentences.count(), 5)
    await page.locator('.word').filter({hasText: 'niña'}).first().click()
    assert.equal(await page.locator('#meaning').inputValue(), 'girl')
    await page.locator('#side button.primary').click()
    const notes = page.getByRole('button', {name: 'Notes', exact: true})
    await notes.click()
    await page.locator('#note').fill('Reading test')
    await page.locator('#apply').click()
    // A read on the same object store waits for all earlier writes.
    await page.evaluate(() => transaction('state', 'readonly', s => s.get('book')))
    await page.reload()
    await sentences.first().waitFor()
    await notes.click()
    assert.equal(await page.locator('#note').inputValue(), 'Reading test')
    await page.locator('#modal > button').click()
    await page.evaluate(() => add([
      doc('Latin', 'alphabet soup.', 'en'),
      doc('Chinese', '我喜欢学习中文。', 'zh'),
      doc('Japanese', '東京大学で日本語を勉強します。', 'ja')
    ]))
    const source = page.locator('#page .sentence')
    await dragAcrossWords(page, source.nth(0))
    await saveMeaning(page, 'two word fragments')
    await selectText(page, source.nth(1), '欢学', true)
    await saveMeaning(page, 'across Chinese words')
    await selectText(page, source.nth(2), '語')
    await saveMeaning(page, 'language')
    await selectText(page, source.nth(2), '京大')
    await saveMeaning(page, 'middle')
    await selectText(page, source.nth(2), '東京大学')
    await saveMeaning(page, 'University of Tokyo')
    await page.evaluate(() => transaction('state', 'readonly', s => s.get('book')))
    await page.reload()
    await source.nth(2).waitFor()
    assert.equal(await source.nth(0).textContent(), 'alphabet soup.')
    assert.equal(await source.nth(1).textContent(), '我喜欢学习中文。')
    assert.equal(await source.nth(2).textContent(), '東京大学で日本語を勉強します。')
    await source.nth(0).locator('.saved').click()
    assert.equal(await page.locator('#meaning').inputValue(), 'two word fragments')
    await source.nth(1).locator('.saved').hover()
    assert.match(await page.locator('#tip').textContent(), /across Chinese words/)
    // All components of an overlapping expression show its saved meanings.
    for (const text of ['東', '京大', '学']) {
      await source.nth(2).getByText(text, {exact: true}).hover()
      const tip = await page.locator('#tip').textContent()
      assert.match(tip, /University of Tokyo/)
      assert.match(tip, /middle/)
    }
    await source.nth(2).getByText('京大', {exact: true}).click()
    assert.equal(await page.locator('#meaning').inputValue(), 'University of Tokyo')
    await page.locator('#side .option').click()
    assert.equal(await page.locator('#meaning').inputValue(), 'middle')
    // Cancellation must preserve the inner entry. Acceptance deletes only
    // that entry and lets the remaining complete expression rejoin.
    const deletionPrompt = 'Delete this saved meaning and flashcard'
    const reset = page.getByRole('button', {name: 'Reset', exact: true})
    expectedConfirmation = {prefix: deletionPrompt, accept: false}
    await reset.click()
    assert.equal(expectedConfirmation, null, 'Reset must ask for confirmation')
    assert.equal(await page.locator('#meaning').inputValue(), 'middle')
    assert.equal(await page.evaluate(() => S.words[literalKey('ja','京大')].m), 'middle')
    expectedConfirmation = {prefix: deletionPrompt, accept: true}
    await reset.click()
    assert.equal(expectedConfirmation, null, 'Confirmed reset must handle the dialog')
    assert.equal(confirmations.length, 2)
    assert.equal(await page.evaluate(() => !!S.words[literalKey('ja','京大')]), false)
    assert.equal(await source.nth(2).locator('.saved').first().textContent(), '東京大学')
    assert.equal(await page.evaluate(() => S.words[literalKey('ja','東京大学')].m), 'University of Tokyo')
    await page.getByRole('button', {name: 'Enter other text'}).click()
    await page.locator('#expression').fill('字|文')
    await page.locator('#apply').click()
    await saveMeaning(page, 'custom text')
    assert.equal(await page.locator('#side h2').textContent(), '字|文')
    // The first import removed the samples but their notes remain accessible.
    await page.getByRole('button', {name: /Notebook/}).first().click()
    assert.match(await page.locator('#list').textContent(), /Reading test/)
    await page.locator('#modal > button').click()
    await page.getByRole('button', {name: 'Edit', exact: true}).click()
    await page.getByRole('button', {name: 'Clear collection'}).click()
    await page.evaluate(() => transaction('state', 'readonly', s => s.get('book')))
    await page.reload()
    await page.getByRole('heading', {name: 'Your reading room'}).waitFor()
    await page.evaluate(() => add([doc('Repasted', 'La niña lee un libro junto a la ventana.', 'es'), doc('New', 'alphabet soup.', 'en')]))
    assert.match(await page.locator('#page .note').first().textContent(), /Reading test/)
    assert.match(await page.locator('#page .gloss').last().textContent(), /two word fragments/)

    // Test the linked selectors and paste actual Unicode via the reader UI.
    await page.locator('#bibleToggle').click()
    assert.equal(await page.locator('#bibleBook option').count(), 73)
    await page.selectOption('#bibleBook', '33')
    assert.equal(await page.locator('#bibleChapter option').count(), 14)
    await page.selectOption('#bibleChapter', '14')
    assert.equal(await page.locator('#bibleVerse option').count(), 42)
    await page.selectOption('#bibleBook', '49')
    await page.selectOption('#bibleChapter', '3')
    await page.selectOption('#bibleVerse', '16')
    assert.equal(await page.locator('#refLabel').textContent(), 'John 3:16')
    for (const [lang, text] of [['fr', '16 Bonjour ami.'], ['zh', '16 你好世界。'], ['ta', '௧௬ தமிழ் புத்தகம்']]) {
      await page.getByRole('button', {name: 'Paste verses', exact:true}).click()
      await page.fill('#pasteLang', lang)
      await page.selectOption('#layout', 'numbered')
      await page.fill('#chapterText', text)
      await page.click('#previewPaste')
      await page.click('#apply')
    }
    await page.click('#stackButton')
    const checks = page.locator('#arrange input')
    for (const box of await checks.all()) {
      const title = await box.locator('..').textContent()
      await box.setChecked(/\((fr|zh|ta)\)/.test(title))
    }
    await page.fill('#meaningLang','bn')
    await page.click('#showStack')
    const group = page.locator('#passage15 .sentence')
    assert.deepEqual(await group.allTextContents(), ['தமிழ் புத்தகம்','Bonjour ami.','你好世界。'])
    await group.nth(1).getByText('Bonjour', {exact:true}).click()
    await saveMeaning(page,'নমস্কার')
    await page.click('#wordView')
    assert.equal(await group.nth(1).locator('.under').first().textContent(),'নমস্কার')
    // Gloss labels in the DOM must not enter source character offsets.
    await group.nth(1).evaluate(el => {
      const [first,second] = el.querySelectorAll('.base')
      window.getSelection().setBaseAndExtent(first.firstChild, 3, second.firstChild, 2)
    })
    await page.click('#inspectText')
    assert.equal(await page.locator('#side h2').textContent(),'jour am')
    await saveMeaning(page,'fragment')
    await page.getByRole('button',{name:'Verse notes',exact:true}).click()
    await page.fill('#note','Shared verse note')
    await page.click('#apply')
    await page.click('#verseStar')
    await page.evaluate(() => transaction('state','readonly',s=>s.get('book')))
    await page.reload()
    await group.first().waitFor()
    assert.equal(await group.count(),3)
    assert.match(await page.locator('#passage15').textContent(),/Shared verse note/)
    assert.equal(await page.locator('#wordView').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#stackButton').getAttribute('aria-pressed'), 'true')

    // Transfer a real, downloaded database backup to a clean browser profile.
    await page.evaluate(async () => {
      await transaction('dict','readwrite',s=>s.put('বন্ধু','fr|bn|ami'))
      help()
    })
    const [download] = await Promise.all([page.waitForEvent('download'),page.click('#dbSave')])
    assert.equal(download.suggestedFilename(),'Trans-T-databases.ttdb')
    const file = await download.path()
    const contents = require('node:fs').readFileSync(file,'utf8')
    assert(!contents.includes('Bonjour ami.') && !contents.includes('தமிழ் புத்தகம்') && !contents.includes('alphabet soup.'))
    const clean = await browser.newPage({viewport:{width:1366,height:768}})
    await clean.context().setOffline(true)
    clean.setDefaultTimeout(15000)
    clean.on('pageerror', e=>errors.push(e.message))
    clean.on('dialog',async d=>{
      if(d.type()==='confirm' && d.message().startsWith('Merge '))return d.accept()
      errors.push(d.message())
      await d.dismiss()
    })
    await clean.goto(pathToFileURL(process.argv[2]).href)
    await clean.locator('#page .row').first().waitFor()
    await clean.evaluate(()=>help())
    await clean.setInputFiles('#dbFile',{name:download.suggestedFilename(),mimeType:'application/octet-stream',buffer:Buffer.from(contents)})
    await clean.waitForFunction(()=>document.getElementById('dbStatus').textContent.startsWith('Restored'))
    assert.equal(await clean.evaluate(()=>transaction('dict','readonly',s=>s.get('fr|bn|ami'))),'বন্ধু')
    await clean.locator('#modal > button').click()
    await clean.locator('#bibleToggle').click()
    assert.equal(await clean.locator('#passage15 .sentence').count(),3)
    assert.deepEqual(await clean.locator('#passage15 .sentence').allTextContents(),['','',''])
    assert.match(await clean.locator('#passage15').textContent(),/Shared verse note/)
    await clean.evaluate(()=>{importVerses(parseVerses('John 3:16 Bonjour ami.',{l:'fr'}),false);openBible()})
    assert.match(await clean.locator('#passage15').textContent(),/নমস্কার/)
    await checkBulkVocabulary(clean)
    await checkBookWords(clean)
    await clean.close()
    console.log('Database-only backup, existing glossary, empty reading room, and stacked Bible and word meanings passed.')
    assert.deepEqual(errors, [])
    console.log('Installed reader passed offline word, drag, Unicode, overlap, save and reload checks.')
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
