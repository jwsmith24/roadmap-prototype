import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('shows the complete tactical roadmap and readiness', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Tactical Airspace Visibility', level: 1 })).toBeVisible()
  await expect(page.getByText('Current roadmap')).toBeVisible()
  await expect(page.getByText('33/43 ready')).toBeVisible()
  await expect(page.getByText('10 items to resolve before publishing')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Roadmap editor' })).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(15)
  await expect(page.getByText('≥80% of airborne UAS assets visible in Maven')).toBeVisible()
})

test('keeps Now, Next, and Later as independent desktop columns', async ({ page }, testInfo) => {
  const boxes = await page.locator('.horizon-column').evaluateAll((elements) => elements.map((element) => {
    const box = element.getBoundingClientRect()
    return { top: Math.round(box.top), left: Math.round(box.left) }
  }))
  if (testInfo.project.name === 'mobile') {
    expect(new Set(boxes.map((box) => box.top)).size).toBe(3)
  } else {
    expect(new Set(boxes.map((box) => box.top)).size).toBe(1)
    expect(new Set(boxes.map((box) => box.left)).size).toBe(3)
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)
})

test('aligns output edit and remove actions in a fixed right-side column', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Mobile uses the normal flowing list layout')
  const actionEdges = await page.getByRole('article', { name: 'Now Outputs' }).locator('.list-actions').evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().right)))
  expect(new Set(actionEdges).size).toBe(1)
})

test('preserves typing order in an active editor', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Mission impact' }).click()
  const editor = page.getByRole('textbox', { name: 'Editing Mission impact' })
  await editor.press('ControlOrMeta+A')
  await editor.pressSequentially('Forward typing order')
  await expect(editor).toHaveValue('Forward typing order')
})

test('fits the complete desktop workbench within the viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Mobile keeps the readable stacked flow')
  for (const theme of ['Linear', 'Material 3', 'Astryx']) {
    await page.getByRole('button', { name: theme, exact: true }).click()
    const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
    expect(overflow).toBeLessThanOrEqual(1)
    await expect(page.getByText('(To be defined, designed, and validated)')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Publish version' })).toBeInViewport()
  }
})

test('edits identity, scalar, metric, list, and note values', async ({ page }) => {
  const edits = [
    ['Roadmap title', 'Coordinated Tactical Airspace'],
    ['Mission impact', 'Improve tactical airspace coordination.'],
    ['Next Metric Current', '75% manually entered'],
    ['Later Outputs note', '(Definition work scheduled)'],
  ] as const

  for (const [label, value] of edits) {
    await page.getByRole('button', { name: `Edit ${label}` }).click()
    const editor = page.getByRole('textbox', { name: `Editing ${label}` })
    await expect(editor).toBeFocused()
    await editor.fill(value)
    await page.getByRole('button', { name: `Save ${label}` }).click()
    await expect(page.getByText(value, { exact: true })).toBeVisible()
  }

  await page.getByRole('button', { name: 'Edit Next Purpose' }).click()
  await page.getByRole('textbox', { name: 'Editing Next Purpose' }).fill('Automate the MSS air picture without manual entry.')
  await page.getByRole('button', { name: 'Save Next Purpose' }).click()
  await expect(page.getByText('Automate the MSS air picture without manual entry.')).toBeVisible()

  await page.getByRole('button', { name: 'Edit Now Assumption 1' }).click()
  await page.getByRole('textbox', { name: 'Editing Now Assumption 1' }).fill('Operators use the automated report consistently.')
  await page.getByRole('button', { name: 'Save Now Assumption 1' }).click()
  await expect(page.getByText('Operators use the automated report consistently.')).toBeVisible()
})

test('adds, completes, and removes a stable list item', async ({ page }) => {
  await page.getByRole('button', { name: 'Add Now Output' }).click()
  await expect(page.getByRole('textbox', { name: 'Editing Now Output 5' })).toBeFocused()
  await page.getByRole('textbox', { name: 'Editing Now Output 5' }).fill('Airspace coordination dashboard')
  await page.getByRole('button', { name: 'Save Now Output 5' }).click()
  await expect(page.getByText('Airspace coordination dashboard')).toBeVisible()
  await page.getByRole('button', { name: 'Remove Now Output 5' }).click()
  await expect(page.getByText('Airspace coordination dashboard')).toHaveCount(0)
  await expect(page.getByRole('article', { name: 'Now Outputs' }).getByText('Standardized Launch Reports', { exact: true })).toBeVisible()
})

test('keeps an empty list visible and blocking', async ({ page }) => {
  await page.getByRole('button', { name: 'Remove Now Assumption 1' }).click()
  await page.getByRole('button', { name: 'Remove Now Assumption 1' }).click()
  const card = page.getByRole('article', { name: 'Now Riskiest assumptions' })
  await expect(card.getByText('No assumptions yet.')).toBeVisible()
  await expect(card.getByRole('button', { name: 'Add Now Assumption' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Missing input 1$/ })).toBeVisible()
})

test('accepts inferred values and drives agent review from a field', async ({ page }) => {
  await page.getByRole('button', { name: 'Accept Roadmap Product vision' }).click()
  await expect(page.getByText('34/43 ready')).toBeVisible()

  await page.getByRole('button', { name: 'Review Roadmap Problem statement' }).click()
  const review = page.getByRole('tabpanel', { name: /Agent review/ })
  await expect(review.getByText('Roadmap · Problem statement')).toBeVisible()
  await expect(review.getByText(/UAS launch reports, positions/)).toBeVisible()
  await expect(review.getByRole('button', { name: 'Accept Problem statement' })).toBeVisible()
})

test('filters nested values and checklist navigation moves focus', async ({ page }) => {
  await page.getByRole('button', { name: /^Agent suggestion/ }).click()
  await expect(page.getByText('Showing 10 of 43 · others dimmed')).toBeVisible()
  await expect(page.getByRole('article', { name: 'Now Desired outcome' })).toHaveAttribute('data-dimmed', 'true')
  await expect(page.getByRole('article', { name: 'Roadmap Product vision' })).not.toHaveAttribute('data-dimmed')

  await page.getByRole('tab', { name: 'Publish checklist' }).click()
  await page.getByRole('button', { name: /Next · Purpose/ }).click()
  await expect(page.getByRole('tab', { name: /Agent review/ })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Next · Purpose', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Edit Next Purpose' })).toBeFocused()
})

test('keeps publish disabled and explains both gates', async ({ page }) => {
  const publish = page.getByRole('button', { name: 'Publish version' })
  await expect(publish).toBeDisabled()
  await expect(page.getByText('Resolve 10 items and add a change note to publish.')).toBeVisible()
  await page.locator('#change-note').fill('Accepted source roadmap.')
  await expect(page.getByText('Resolve 10 items to publish.')).toBeVisible()
})

test('enables publishing after resolving inferred values and adding a change note', async ({ page }) => {
  const acceptButtons = page.getByRole('button', { name: /^Accept / })
  while (await acceptButtons.count()) await acceptButtons.first().click()
  await expect(page.getByText('43/43 ready')).toBeVisible()
  await page.locator('#change-note').fill('Accepted inferred roadmap context.')
  await expect(page.getByRole('button', { name: 'Publish version' })).toBeEnabled()
})

test('preserves themes, modes, rail controls, and visible keyboard focus', async ({ page }) => {
  for (const prototype of ['Linear', 'Material 3', 'Astryx']) {
    await page.getByRole('button', { name: prototype, exact: true }).click()
    await expect(page.getByRole('button', { name: prototype, exact: true })).toHaveAttribute('aria-current', 'page')
  }
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  await page.getByRole('button', { name: 'Collapse review panel' }).click()
  await expect(page.getByRole('complementary', { name: 'Review and publish (collapsed)' })).toBeVisible()
  await page.getByRole('button', { name: /Open review panel/ }).click()
  await page.keyboard.press('Tab')
  const outline = await page.locator(':focus').evaluate((element) => getComputedStyle(element).outlineStyle)
  expect(outline).not.toBe('none')
})

test('desktop workspace visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop snapshot only')
  await expect(page).toHaveScreenshot('tactical-roadmap-desktop.png', { fullPage: true })
})

test('mobile workspace visual regression', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Mobile snapshot only')
  await expect(page).toHaveScreenshot('tactical-roadmap-mobile.png', { fullPage: true })
})
