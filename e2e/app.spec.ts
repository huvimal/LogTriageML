import { expect, test } from '@playwright/test'

test.beforeEach(({ page }) => { page.on('request', (r) => { if (!/^(http:\/\/localhost|blob:|data:)/.test(r.url())) throw new Error(`Unexpected request to ${r.url()}`) }) })

test('shows what is new in the sample', async ({ page }) => {
  await page.goto('/?lang=vi')
  const fresh = page.getByRole('region', { name: 'Chưa từng thấy' })
  await expect(fresh.locator('li')).toHaveCount(2)
  await fresh.locator('.row').first().click()
  await expect(fresh.locator('pre')).toContainText('PaymentClient.charge')
})
test('opens a file, compares it and exports', async ({ page }) => {
  await page.goto('/?lang=en')
  const line = (n: number, text: string) => Array.from({ length: n }, (_, i) => `2026-01-01 00:00:${String(i % 60).padStart(2, '0')} INFO ${text} ${i}`).join('\n')
  await page.getByTestId('file1').setInputFiles({ name: 'a.log', mimeType: 'text/plain', buffer: Buffer.from(line(50, 'tick')) })
  await page.getByTestId('file0').setInputFiles({ name: 'b.log', mimeType: 'text/plain', buffer: Buffer.from(`${line(50, 'tick')}\n2026-01-01 00:01:00 ERROR <img src=x onerror=document.title=1> =cmd`) })
  await expect(page.getByRole('region', { name: 'Never seen before' }).locator('li')).toHaveCount(1)
  await expect(page.locator('.pattern').first()).toContainText('<img src')
  const wait = page.waitForEvent('download'); await page.getByRole('button', { name: 'Download CSV' }).click(); expect((await wait).suggestedFilename()).toBe('log-patterns.csv')
})
test('pasted text, search, and a file that is not a log', async ({ page }) => {
  await page.goto('/?lang=en')
  await page.getByRole('region', { name: 'Log to inspect' }).getByRole('button', { name: 'Paste log' }).click()
  await page.getByRole('textbox', { name: 'Paste log' }).fill('alpha one\nbeta two'); await page.getByRole('button', { name: 'Read log' }).click()
  await page.getByRole('searchbox').fill('beta'); await expect(page.getByRole('region', { name: 'Never seen before' }).locator('li')).toHaveCount(1)
  await page.getByTestId('file0').setInputFiles({ name: 'x.png', mimeType: 'image/png', buffer: Buffer.from([1, 0, 2, 0]) }); await expect(page.getByRole('alert')).toBeVisible()
})
test('fits a phone', async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/?lang=vi'); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390) })
