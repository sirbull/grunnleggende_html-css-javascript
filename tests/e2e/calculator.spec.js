import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { currentLesson, lessonTitle, showResult } from './helpers.js';

const exampleUrl = 'examples/combined/project-calculator/';
const press = async (scope, labels) => {
  for (const name of labels) await scope.getByRole('button', { name, exact: true }).click();
};

test('calculator handles arithmetic, editing, state transitions and recovery', async ({ page }) => {
  await page.goto(exampleUrl);
  const cases = [
    [['1', '2', 'Pluss', '7', 'Er lik'], '19'],
    [['9', 'Minus', '1', '2', 'Er lik'], '-3'],
    [['6', 'Ganger', '7', 'Er lik'], '42'],
    [['8', 'Delt på', '2', 'Er lik'], '4'],
    [['0', 'Desimalkomma', '1', 'Pluss', '0', 'Desimalkomma', '2', 'Er lik'], '0,3'],
    [['Desimalkomma', '5', 'Pluss', 'Desimalkomma', '5', 'Er lik'], '1'],
    [['1', 'Desimalkomma', 'Desimalkomma', '2'], '1,2'],
    [['0', '0', '5'], '5'],
    [['1', '2', '3', 'Slett siste siffer'], '12'],
    [['Bytt fortegn', 'Slett siste siffer'], '0'],
    [['8', 'Pluss', 'Ganger', '2', 'Er lik'], '16'],
    [['2', 'Pluss', '3', 'Ganger', '4', 'Er lik'], '20'],
    [['8', 'Ganger', 'Bytt fortegn', '2', 'Er lik'], '-16'],
    [['2', '0', '0', 'Ganger', '2', '0', 'Prosent', 'Er lik'], '40'],
    [['2', 'Pluss', '3', 'Er lik', '4'], '4'],
    [['2', 'Pluss', '3', 'Er lik', 'Ganger', '4', 'Er lik'], '20'],
    [['2', 'Pluss', '3', 'Er lik', 'Er lik'], '5'],
    [['8', 'Pluss', 'Er lik'], '8'],
    [['8', 'Pluss', 'Nullstill', '2', 'Er lik'], '2'],
    [['0', 'Ganger', '9', 'Er lik'], '0'],
    [['9', 'Delt på', '0', 'Er lik'], 'Feil'],
    [['9', 'Delt på', '0', 'Er lik', '5', 'Pluss', '2', 'Er lik'], '7'],
    [['9', 'Delt på', '0', 'Er lik', 'Slett siste siffer'], '0'],
  ];
  for (const [keys, expected] of cases) {
    await press(page, ['Nullstill', ...keys]);
    await expect(page.locator('#resultat'), keys.join(' ')).toHaveText(expected);
  }
  await press(page, ['Nullstill', '8', 'Pluss']);
  await expect(page.getByRole('button', { name: 'Pluss', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#regnestykke')).toHaveText('8 +');
  await press(page, ['2', 'Er lik']);
  await expect(page.locator('#regnestykke')).toHaveText('8 + 2 =');
});

test('keyboard shares the rules, limits input and preserves native button activation', async ({ page }) => {
  await page.goto(exampleUrl);
  await page.keyboard.type('1234567890123');
  await expect(page.locator('#resultat')).toHaveText('123456789012');
  await expect(page.locator('#melding')).toContainText('12 sifre');
  await page.keyboard.press('Escape');
  await page.keyboard.type('12,5*2');
  await page.keyboard.press('Enter');
  await expect(page.locator('#resultat')).toHaveText('25');
  await page.keyboard.press('Delete');
  await page.keyboard.type('123');
  await page.keyboard.press('Backspace');
  await expect(page.locator('#resultat')).toHaveText('12');
  await page.keyboard.press('Escape');
  await page.keyboard.type('200*20%=');
  await expect(page.locator('#resultat')).toHaveText('40');
  await page.keyboard.press('Escape');
  await page.keyboard.type('0.00000000001/100=');
  await expect(page.locator('#resultat')).toHaveText('1e-13');
  await page.keyboard.type('7');
  await expect(page.locator('#resultat')).toHaveText('7');
  await page.keyboard.press('Escape');
  await page.keyboard.type('2+');
  await page.getByRole('button', { name: '3', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#resultat')).toHaveText('3');
  await expect(page.locator('#regnestykke')).toHaveText('2 +');
  await page.getByRole('button', { name: 'Er lik', exact: true }).press('Space');
  await expect(page.locator('#resultat')).toHaveText('5');
});

test('both calculator themes stay accessible and fit a narrow screen', async ({ page }, testInfo) => {
  await page.goto(exampleUrl);
  for (const theme of ['mork', 'lys']) {
    if (theme === 'lys') await page.getByRole('button', { name: 'Lyst tema' }).click();
    await expect(page.locator('.verksted')).toHaveAttribute('data-tema', theme);
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(report.violations).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`calculator-${theme}.png`), fullPage: true });
  }
  await expect(page.getByRole('button', { name: 'Lyst tema' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Lyst tema' }).click();
  await expect(page.locator('.verksted')).toHaveAttribute('data-tema', 'mork');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const buttons = await page.locator('.taster button').evaluateAll(nodes => nodes.map(node => {
    const rect = node.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: rect.width, height: rect.height };
  }));
  expect(buttons.every(rect => rect.left >= 0 && rect.right <= 320 && rect.width >= 24 && rect.height >= 44)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('calculator-mobile.png'), fullPage: true });
});

test('calculator guide opens in the course and runs inside the sandbox and workshop', async ({ page }) => {
  await page.goto('#/combined/advanced/project-calculator');
  await expect(lessonTitle(page)).toHaveText('Bygg en komplett kalkulator');
  await expect(currentLesson(page).locator('.reading-step')).toHaveCount(19);
  const demo = await showResult(page);
  await press(demo, ['6', 'Ganger', '7', 'Er lik']);
  await expect(demo.locator('#resultat')).toHaveText('42');
  const firstStep = page.locator('#step-project-calculator-goal');
  await firstStep.getByRole('button', { name: /Prøv selv i/ }).click();
  const workshop = page.frameLocator('iframe[title^="Resultat:"]');
  await press(workshop, ['8', 'Pluss', '2', 'Er lik']);
  await expect(workshop.locator('#resultat')).toHaveText('10');
  await expect(page.locator('.workshop .console-error')).toHaveCount(0);
});
