import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { currentLesson, lessonTitle, showResult } from './helpers.js';
import { readFile } from 'node:fs/promises';
import { parseSteps, resolveStepCode } from '../../src/core/content.js';
import { previewDocument } from '../../src/core/preview.js';

const exampleUrl = 'examples/combined/project-calculator/';
const press = async (scope, labels) => {
  for (const name of labels) await scope.getByRole('button', { name, exact: true }).click();
};

test('calculator handles arithmetic, editing, state transitions and recovery', async ({ page }) => {
  await page.goto(exampleUrl);
  const cases = [
    [['1', '2', 'Add', '7', 'Equals'], '19'],
    [['9', 'Subtract', '1', '2', 'Equals'], '-3'],
    [['6', 'Multiply', '7', 'Equals'], '42'],
    [['8', 'Divide', '2', 'Equals'], '4'],
    [['0', 'Decimal separator', '1', 'Add', '0', 'Decimal separator', '2', 'Equals'], '0,3'],
    [['Decimal separator', '5', 'Add', 'Decimal separator', '5', 'Equals'], '1'],
    [['1', 'Decimal separator', 'Decimal separator', '2'], '1,2'],
    [['0', '0', '5'], '5'],
    [['1', '2', '3', 'Delete last digit'], '12'],
    [['Change sign', 'Delete last digit'], '0'],
    [['8', 'Add', 'Multiply', '2', 'Equals'], '16'],
    [['2', 'Add', '3', 'Multiply', '4', 'Equals'], '20'],
    [['8', 'Multiply', 'Change sign', '2', 'Equals'], '-16'],
    [['2', '0', '0', 'Multiply', '2', '0', 'Percent', 'Equals'], '40'],
    [['2', 'Add', '3', 'Equals', '4'], '4'],
    [['2', 'Add', '3', 'Equals', 'Multiply', '4', 'Equals'], '20'],
    [['2', 'Add', '3', 'Equals', 'Equals'], '5'],
    [['8', 'Add', 'Equals'], '8'],
    [['8', 'Add', 'Clear', '2', 'Equals'], '2'],
    [['0', 'Multiply', '9', 'Equals'], '0'],
    [['9', 'Divide', '0', 'Equals'], 'Error'],
    [['9', 'Divide', '0', 'Equals', '5', 'Add', '2', 'Equals'], '7'],
    [['9', 'Divide', '0', 'Equals', 'Delete last digit'], '0'],
  ];
  for (const [keys, expected] of cases) {
    await press(page, ['Clear', ...keys]);
    await expect(page.locator('#result'), keys.join(' ')).toHaveText(expected);
  }
  await press(page, ['Clear', '8', 'Add']);
  await expect(page.getByRole('button', { name: 'Add', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#expression')).toHaveText('8 +');
  await press(page, ['2', 'Equals']);
  await expect(page.locator('#expression')).toHaveText('8 + 2 =');
});

test('calculator stays accessible and fits a narrow screen', async ({ page }, testInfo) => {
  await page.goto(exampleUrl);
  const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(report.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('calculator.png'), fullPage: true });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const buttons = await page.locator('.keys button').evaluateAll(nodes => nodes.map(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: rect.width, height: rect.height };
  }));
  expect(buttons.every(rect => rect.left >= 0 && rect.right <= 320 && rect.width >= 24 && rect.height >= 44)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('calculator-mobile.png'), fullPage: true });
});

test('calculator guide opens in the course and runs inside the sandbox and workshop', async ({ page }) => {
  await page.addInitScript(() => {
    if (window === window.top) localStorage.setItem('webverkstedet:code:project-calculator', JSON.stringify({ html: '<p>Old draft</p>', css: '', js: 'const oldDraft = 7;' }));
  });
  await page.goto('#/combined/advanced/project-calculator');
  await expect(lessonTitle(page)).toHaveText('Bygg en komplett kalkulator');
  await expect(currentLesson(page).locator('.reading-step')).toHaveCount(43);
  const demo = await showResult(page);
  await press(demo, ['6', 'Multiply', '7', 'Equals']);
  await expect(demo.locator('#result')).toHaveText('42');
  const firstStep = page.locator('#step-project-calculator-goal');
  await firstStep.getByRole('button', { name: /Prøv selv i/ }).click();
  const workshop = page.frameLocator('iframe[title^="Resultat:"]');
  await press(workshop, ['8', 'Add', '2', 'Equals']);
  await expect(workshop.locator('#result')).toHaveText('10');
  await expect(page.locator('.workshop .console-error')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('webverkstedet:code:project-calculator')).html)).toBe('<p>Old draft</p>');
});

test('small code panels, previews and workshops follow the current calculator step', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    if (window === window.top) localStorage.setItem('webverkstedet:code:project-calculator:css-grid', JSON.stringify({ html: '<p>Old step draft</p>', css: '', js: '' }));
  });
  await page.goto('#/combined/advanced/project-calculator');
  const focus = page.getByRole('button', { name: 'Fokusmodus', exact: true });
  if (await focus.getAttribute('aria-pressed') === 'true') await focus.click();

  const initial = page.locator('#step-project-calculator-html');
  await initial.getByRole('tab', { name: 'Resultat', exact: true }).click();
  await expect(initial.frameLocator('iframe').getByRole('button')).toHaveCount(0);
  const grid = page.locator('#step-project-calculator-css-grid');
  await expect(grid.getByRole('tab', { name: 'HTML-kode' })).toHaveCount(0);
  await expect(grid.getByRole('tab', { name: 'JavaScript-kode' })).toHaveCount(0);
  await expect(grid.locator('pre')).toContainText('grid-template-columns: repeat(4, 1fr)');
  await expect(grid.locator('pre')).not.toContainText('body {');
  await expect(grid.locator('pre')).not.toContainText('.keys .operator');
  await grid.screenshot({ path: testInfo.outputPath('calculator-grid-step.png') });
  await grid.getByRole('tab', { name: 'Resultat', exact: true }).click();
  await expect(grid.frameLocator('iframe').getByRole('button')).toHaveCount(20);
  const columns = () => grid.frameLocator('iframe').locator('.keys').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
  expect(await columns()).toBe(4);

  await grid.getByRole('button', { name: /Prøv selv i/ }).click();
  await expect(page.getByRole('tab', { name: 'CSS', exact: true })).toHaveAttribute('aria-selected', 'true');
  const cssEditor = page.getByRole('textbox', { name: 'CSS-kode', exact: true });
  await expect(cssEditor).toContainText('body {');
  // CodeMirror renders the visible portion of a file. Go to the end before checking later rules.
  await cssEditor.press('ControlOrMeta+End');
  await expect(cssEditor).toContainText('grid-template-columns');
  await expect(cssEditor).not.toContainText('.keys .operator');
  await page.keyboard.insertText('\n.keys { gap: 1px; }');
  const workshop = page.frameLocator('iframe[title^="Resultat:"]');
  await expect(workshop.locator('.keys')).toHaveCSS('gap', '1px');
  await page.getByRole('button', { name: 'Lukk verksted', exact: true }).click();

  const beforeGrid = page.locator('#step-project-calculator-css-display');
  await beforeGrid.getByRole('button', { name: /Prøv selv i/ }).click();
  await expect(workshop.locator('.keys')).toHaveCSS('display', 'block');
  await cssEditor.press('ControlOrMeta+End');
  await expect(cssEditor).not.toContainText('grid-template-columns');
  await expect(cssEditor).not.toContainText('gap: 1px');
  await page.getByRole('button', { name: 'Lukk verksted', exact: true }).click();
  await grid.getByRole('button', { name: /Prøv selv i/ }).click();
  await cssEditor.press('ControlOrMeta+End');
  await expect(cssEditor).toContainText('gap: 1px');
});

test('every accumulated calculator stage starts without errors and the last one calculates', async ({ page }) => {
  test.setTimeout(60000);
  const guide = await readFile('public/content/combined/advanced/project-calculator.md', 'utf8');
  const steps = parseSteps(guide).filter(step => !step.complete);
  await page.goto(exampleUrl);
  await page.evaluate(() => {
    document.body.replaceChildren();
    const frame = document.createElement('iframe');
    frame.sandbox = 'allow-scripts';
    document.body.append(frame);
    window.stageMessages = [];
    window.addEventListener('message', event => {
      if (event.source === frame.contentWindow) window.stageMessages.push(event.data);
    });
  });
  let built = { html: '', css: '', js: '' };
  for (const step of steps) {
    built = resolveStepCode(step.markdown, built).files;
    // Skip pure reading steps before the HTML document exists.
    if (!built.html) continue;
    await page.evaluate(doc => {
      window.stageMessages = [];
      document.querySelector('iframe').srcdoc = doc;
    }, previewDocument(built, step.id));
    await expect.poll(() => page.evaluate(() => window.stageMessages.some(message => message.type === 'ready' || message.type === 'error')), { message: step.id }).toBe(true);
    expect(await page.evaluate(() => window.stageMessages.filter(message => message.type === 'error')), step.id).toEqual([]);
  }
  const final = page.frameLocator('iframe');
  await press(final, ['6', 'Multiply', '7', 'Equals']);
  await expect(final.locator('#result')).toHaveText('42');
});
