import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('keeps the roadmap primary and exposes readiness immediately', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Mission Enablement', level: 1 })).toBeVisible()
  await expect(page.getByText('5 items to resolve before publishing')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Filter roadmap items' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Roadmap editor' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Publish version' })).toBeDisabled()
  await expect(page.getByText('Resolve 5 items and add a change note to publish.')).toBeVisible()

  const editorWidth = await page.getByRole('region', { name: 'Roadmap editor' }).evaluate((element) => element.getBoundingClientRect().width)
  const railWidth = await page.getByRole('complementary', { name: 'Review and publish' }).evaluate((element) => element.getBoundingClientRect().width)
  expect(editorWidth).toBeGreaterThan(railWidth * 2)
})

test('board cards share one row height across horizons', async ({ page }) => {
  const boxes = await page.locator('.roadmap-field').evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect()
    return { horizon: element.getAttribute('data-horizon'), top: Math.round(rect.top), height: Math.round(rect.height) }
  }))
  expect(boxes).toHaveLength(9)
  const heights = new Set(boxes.map((box) => box.height))
  expect(heights.size).toBe(1)
  for (let row = 0; row < 3; row++) {
    const tops = new Set(boxes.slice(row * 3, row * 3 + 3).map((box) => box.top))
    expect(tops.size).toBe(1)
  }
  const overflowing = await page.locator('.roadmap-field').evaluateAll((elements) => elements.filter((element) => element.scrollHeight > element.clientHeight + 1).length)
  expect(overflowing).toBe(0)
})

test('collapses and expands the review panel while preserving permission gating', async ({ page }) => {
  await page.getByRole('tab', { name: /Agent review/ }).click()
  await expect(page.getByRole('button', { name: 'Apply to draft' })).toBeDisabled()
  await page.getByRole('checkbox', { name: /allow agent changes/i }).check()
  await expect(page.getByRole('button', { name: 'Apply to draft' })).toBeEnabled()
  await page.getByRole('button', { name: 'Collapse review panel' }).click()
  await expect(page.getByRole('complementary', { name: 'Review and publish (collapsed)' })).toBeVisible()
  await page.getByRole('button', { name: /Open review panel/ }).click()
  await expect(page.getByRole('complementary', { name: 'Review and publish' })).toBeVisible()
})

test('filters actionable roadmap items', async ({ page }) => {
  await page.getByRole('button', { name: /^Missing input/ }).click()
  await expect(page.getByText('Showing 1 of 9 · others dimmed')).toBeVisible()
  await expect(page.getByRole('article', { name: 'Next Metric' })).not.toHaveAttribute('data-dimmed')
  await expect(page.getByRole('article', { name: 'Now Desired outcome' })).toHaveAttribute('data-dimmed', 'true')
  await expect(page.locator('.metric-grid .missing-value')).toHaveCount(4)
})

test('edits and saves a field with Edited provenance', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Now Desired outcome' }).click()
  const editor = page.getByRole('textbox', { name: 'Editing Now Desired outcome' })
  await expect(editor).toBeFocused()
  await editor.fill('Leaders make decisions from one current delivery view.')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Leaders make decisions from one current delivery view.')).toBeVisible()
  await expect(page.getByRole('article', { name: 'Now Desired outcome' }).getByText('Edited')).toBeVisible()
})

test('required metadata meets minimum type sizes and focus is visible', async ({ page }) => {
  const sizes = await page.locator('.status-badge, .provenance, .horizon-count, .ready-state, .filter-row button span').evaluateAll((elements) => elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)))
  expect(sizes.length).toBeGreaterThan(0)
  expect(sizes.every((size) => size >= 12)).toBe(true)

  const editable = await page.locator('.field-value').evaluateAll((elements) => elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)))
  expect(editable.every((size) => size >= 15)).toBe(true)

  await page.keyboard.press('Tab')
  const outline = await page.locator(':focus').evaluate((element) => getComputedStyle(element).outlineStyle)
  expect(outline).not.toBe('none')
})

test('light and dark modes use intentional contrasting status tokens', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    const colors = await page.locator('.app-shell').evaluate(() => {
      const decision = getComputedStyle(document.querySelector('.status-badge.needs-decision')!)
      const missing = getComputedStyle(document.querySelector('.missing-value')!)
      const suggestion = getComputedStyle(document.querySelector('.status-badge.agent-suggestion')!)
      return { decision: decision.color, decisionBackground: decision.backgroundColor, missing: missing.color, suggestion: suggestion.color }
    })
    expect(colors.decision).not.toBe(colors.decisionBackground)
    expect(new Set([colors.decision, colors.missing, colors.suggestion]).size).toBe(3)
  }
})

test('comparison prototypes preserve the shared workspace behavior', async ({ page }) => {
  for (const prototype of ['Linear', 'Material 3', 'Astryx']) {
    await page.getByRole('button', { name: prototype, exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Mission Enablement', level: 1 })).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Review and publish' })).toBeVisible()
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
  await page.getByRole('tab', { name: /Agent review/ }).click()
  await expect(page).toHaveScreenshot('agent-review-open.png', { fullPage: true })
})

test('filtered roadmap visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Required at desktop width')
  await page.getByRole('button', { name: /^Missing input/ }).click()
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
