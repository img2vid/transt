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

async function main() {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    const page = await browser.newPage({viewport: {width: 1366, height: 768}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('dialog', async dialog => { errors.push(dialog.message()); await dialog.dismiss() })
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
    await source.nth(2).getByText('京大', {exact: true}).click()
    assert.equal(await page.locator('#meaning').inputValue(), 'University of Tokyo')
    await page.locator('#side .option').click()
    assert.equal(await page.locator('#meaning').inputValue(), 'middle')
    await page.getByRole('button', {name: 'Reset', exact: true}).click()
    assert.equal(await source.nth(2).locator('.saved').first().textContent(), '東京大学')
    await page.getByRole('button', {name: 'Enter other text'}).click()
    await page.locator('#expression').fill('字|文')
    await page.locator('#apply').click()
    await saveMeaning(page, 'custom text')
    assert.equal(await page.locator('#side h2').textContent(), '字|文')
    assert.deepEqual(errors, [])
    console.log('Installed reader passed offline word, drag, Unicode, overlap, save and reload checks.')
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
