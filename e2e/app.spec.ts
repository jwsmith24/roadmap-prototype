import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('keeps the roadmap primary and exposes readiness immediately', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Mission Enablement', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: '5 items require resolution' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Roadmap editor' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Publish version' })).toBeDisabled()
  await expect(page.getByText('5 decisions required before publishing')).toBeVisible()

  const editorWidth = await page.getByRole('region', { name: 'Roadmap editor' }).evaluate((element) => element.getBoundingClientRect().width)
  const agentWidth = await page.getByRole('complementary', { name: 'Agent review summary' }).evaluate((element) => element.getBoundingClientRect().width)
  expect(editorWidth).toBeGreaterThan(agentWidth)
})

test('collapses and expands agent review while preserving permission gating', async ({ page }) => {
  await expect(page.getByRole('complementary', { name: 'Agent review panel' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Apply to draft' })).toBeDisabled()
  await page.getByRole('checkbox', { name: /allow agent changes/i }).check()
  await expect(page.getByRole('button', { name: 'Apply to draft' })).toBeEnabled()
  await page.getByRole('button', { name: 'Close agent review' }).click()
  await expect(page.getByRole('complementary', { name: 'Agent review summary' })).toBeVisible()
  await page.getByRole('button', { name: 'Open review' }).click()
  await expect(page.getByRole('complementary', { name: 'Agent review panel' })).toBeVisible()
})

test('filters actionable roadmap items', async ({ page }) => {
  await page.getByRole('button', { name: /Missing input/ }).click()
  await expect(page.getByRole('button', { name: 'Edit Next Metric' })).toBeVisible()
  await expect(page.locator('.metric-grid').getByText('Missing input')).toHaveCount(3)
  await expect(page.getByText('No missing input items in Now.')).toBeVisible()
  await expect(page.getByText('Give unit leaders a current, trusted delivery picture.')).toHaveCount(0)
})

test('edits and saves a field with Edited provenance', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Now Desired outcome' }).click()
  const editor = page.getByRole('textbox', { name: 'Editing Now Desired outcome' })
  await expect(editor).toBeFocused()
  await editor.fill('Leaders make decisions from one current delivery view.')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Leaders make decisions from one current delivery view.')).toBeVisible()
  await expect(page.locator('.horizon-column').filter({ has: page.getByRole('heading', { name: 'Now' }) }).getByText('Edited')).toBeVisible()
})

test('required metadata meets minimum type sizes and focus is visible', async ({ page }) => {
  const sizes = await page.locator('.status-badge, .provenance, .horizon-title span').evaluateAll((elements) => elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)))
  expect(sizes.every((size) => size >= 12)).toBe(true)

  await page.keyboard.press('Tab')
  const outline = await page.locator(':focus').evaluate((element) => getComputedStyle(element).outlineStyle)
  expect(outline).not.toBe('none')
})

test('light and dark modes use intentional contrasting status tokens', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    const colors = await page.locator('.app-shell').evaluate(() => {
      const status = getComputedStyle(document.querySelector('.status-badge')!)
      const missing = getComputedStyle(document.querySelector('.missing-value')!)
      return { status: status.color, statusBackground: status.backgroundColor, missing: missing.color }
    })
    expect(colors.status).not.toBe(colors.statusBackground)
    expect(colors.missing).not.toBe(colors.status)
  }
})

test('comparison prototypes preserve the shared workspace behavior', async ({ page }) => {
  for (const prototype of ['Linear', 'Material 3', 'Astryx']) {
    await page.getByRole('button', { name: prototype, exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Mission Enablement', level: 1 })).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Agent review panel' })).toBeVisible()
  }
})

test('Linear light workspace visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'wide-desktop', 'Required at laptop and desktop widths')
  await expect(page).toHaveScreenshot('linear-light-workspace.png', { fullPage: true })
})

test('Linear dark workspace visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'wide-desktop', 'Required at laptop and desktop widths')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page).toHaveScreenshot('linear-dark-workspace.png', { fullPage: true })
})

test('agent review visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Required at desktop width')
  await page.getByRole('button', { name: 'Open review' }).click()
  await expect(page).toHaveScreenshot('agent-review-open.png', { fullPage: true })
})

test('filtered roadmap visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Required at desktop width')
  await page.getByRole('button', { name: /Missing input/ }).click()
  await expect(page).toHaveScreenshot('roadmap-filtered.png', { fullPage: true })
})

for (const mode of ['light', 'dark'] as const) {
  test(`focused editable field visual regression in ${mode} mode`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'Required at desktop width')
    if (mode === 'dark') await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await page.getByRole('button', { name: 'Edit Now Desired outcome' }).click()
    await expect(page.getByRole('textbox', { name: 'Editing Now Desired outcome' })).toBeFocused()
    await expect(page).toHaveScreenshot(`editable-field-focus-${mode}.png`, { fullPage: true })
  })
}
