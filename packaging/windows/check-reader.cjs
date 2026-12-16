// Run against the file that Windows setup installed, using an isolated browser profile.
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright-core')

async function main() {
  const browser = await chromium.launch({channel: 'chrome', headless: true})
  try {
    const page = await browser.newPage({viewport: {width: 1366, height: 768}})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('dialog', async dialog => { errors.push(dialog.message()); await dialog.dismiss() })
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
    assert.deepEqual(errors, [])
    console.log('Installed reader opened, looked up a word, and restored a saved note.')
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
