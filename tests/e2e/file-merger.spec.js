import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { axeViolations } from './helpers.js';

const upload = (name, text) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text, 'utf8') });
const fixtureHtml = '<!doctype html><html lang="nb"><head><title>Min side</title></head><body><h1>En øvelse</h1><button id="test">Prøv</button><p id="answer">Venter</p></body></html>';
const fixtureCss = '#answer { color: rgb(10, 100, 40); }';
const fixtureJs = 'document.querySelector("#test").addEventListener("click", function () { document.querySelector("#answer").textContent = "Det virker!"; });';

async function saveDownload(page, testInfo, filename = 'samlet.html') {
  const waiting = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Last ned HTML-filen', exact: true }).click();
  const download = await waiting;
  const path = testInfo.outputPath(filename);
  await download.saveAs(path);
  return { download, path, html: await readFile(path, 'utf8') };
}

test('three individual uploads produce a calculator that works as one local HTML file', async ({ page }, testInfo) => {
  await page.goto('#/combined/advanced/project-calculator');
  await page.getByRole('link', { name: 'Samle filer', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Samle filer');
  await expect(page.getByRole('link', { name: 'Samle filer', exact: true })).toHaveAttribute('aria-current', 'page');
  const build = page.getByRole('button', { name: 'Slå sammen filene', exact: true });
  await expect(build).toBeDisabled();
  const folder = 'public/examples/combined/project-calculator/';
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(folder + 'index.html');
  await page.getByLabel('Velg CSS-fil', { exact: true }).setInputFiles(folder + 'style.css');
  await page.getByLabel('Velg JavaScript-fil', { exact: true }).setInputFiles(folder + 'script.js');
  await expect(page.locator('.merge-status')).toContainText('3 filer er valgt');
  await page.getByLabel('Navn på HTML-filen', { exact: true }).fill('My calculator');
  await build.click();
  const result = await saveDownload(page, testInfo, 'kalkulator.html');
  expect(result.download.suggestedFilename()).toBe('My calculator.html');
  expect(result.html).not.toContain('src="script.js"');
  expect(result.html).not.toContain('href="style.css"');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(result.path).href);
  await expect(page).toHaveTitle('My calculator');
  await page.getByRole('button', { name: '6', exact: true }).click();
  await page.getByRole('button', { name: 'Multiply', exact: true }).click();
  await page.getByRole('button', { name: '7', exact: true }).click();
  await page.getByRole('button', { name: 'Equals', exact: true }).click();
  await expect(page.locator('#result')).toHaveText('42');
  await expect(page.locator('.calculator')).toHaveCSS('background-color', 'rgb(23, 33, 46)');
  expect(errors).toEqual([]);
});

test('bulk selection recognizes files in any order and inserts files without existing links', async ({ page }, testInfo) => {
  await page.goto('#/samle-filer');
  await page.getByLabel('Velg filer samlet', { exact: true }).setInputFiles([
    upload('APP.JS', fixtureJs), upload('Design.CSS', fixtureCss), upload('Side.HTML', fixtureHtml),
  ]);
  await expect(page.locator('.merge-selected')).toHaveText([/Side.HTML/, /Design.CSS/, /APP.JS/]);
  await page.getByRole('button', { name: 'Slå sammen filene', exact: true }).click();
  const result = await saveDownload(page, testInfo);
  await page.goto(pathToFileURL(result.path).href);
  await page.getByRole('button', { name: 'Prøv', exact: true }).click();
  await expect(page.locator('#answer')).toHaveText('Det virker!');
  await expect(page.locator('#answer')).toHaveCSS('color', 'rgb(10, 100, 40)');
});

for (const optionalKind of ['css', 'js']) {
  test(`HTML plus only ${optionalKind.toUpperCase()} produces a working download`, async ({ page }, testInfo) => {
    await page.goto('#/samle-filer');
    const html = upload('index.html', fixtureHtml);
    if (optionalKind === 'css') {
      await page.getByLabel('Velg filer samlet', { exact: true }).setInputFiles([html, upload('style.css', fixtureCss)]);
    } else {
      await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(html);
      await page.getByLabel('Velg JavaScript-fil', { exact: true }).setInputFiles(upload('script.js', fixtureJs));
    }
    await expect(page.locator('.merge-status')).toContainText('2 filer er valgt');
    await page.getByRole('button', { name: 'Slå sammen filene', exact: true }).click();
    const result = await saveDownload(page, testInfo);
    await page.goto(pathToFileURL(result.path).href);
    if (optionalKind === 'css') {
      await expect(page.locator('#answer')).toHaveCSS('color', 'rgb(10, 100, 40)');
      expect(result.html).not.toContain(fixtureJs);
    } else {
      await page.getByRole('button', { name: 'Prøv', exact: true }).click();
      await expect(page.locator('#answer')).toHaveText('Det virker!');
      expect(result.html).not.toContain(fixtureCss);
    }
  });
}

test('CSS and JavaScript may be selected first but cannot be combined without HTML', async ({ page }) => {
  await page.goto('#/samle-filer');
  await page.getByLabel('Velg filer samlet', { exact: true }).setInputFiles([upload('style.css', fixtureCss), upload('script.js', fixtureJs)]);
  await expect(page.locator('.merge-status')).toHaveText('Legg til en HTML-fil for å kunne slå sammen filene.');
  const build = page.getByRole('button', { name: 'Slå sammen filene', exact: true });
  await expect(build).toBeDisabled();
  await expect(page.locator('.merge-output')).toBeHidden();
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(upload('index.html', fixtureHtml));
  await expect(build).toBeEnabled();
  await build.click();
  await expect(page.getByRole('link', { name: 'Last ned HTML-filen', exact: true })).toBeVisible();
});

test('invalid selections and missing references get clear messages, and imported code never runs in the tool', async ({ page }) => {
  const requests = [];
  page.on('request', request => { if (request.url().includes('should-not-request.invalid')) requests.push(request.url()); });
  await page.goto('#/samle-filer');
  await page.getByLabel('Velg filer samlet', { exact: true }).setInputFiles([upload('a.css', ''), upload('b.css', '')]);
  await expect(page.getByRole('alert')).toContainText('bare én CSS');
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(upload('bad.css', 'body {}'));
  await expect(page.getByRole('alert')).toContainText('HTML-fil i denne boksen');
  const code = '<html><head><link rel="stylesheet" href="style.css"></head><body><script>window.uploadedCodeRan = true;</script><img src="https://should-not-request.invalid/image.png"></body></html>';
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(upload('side.html', code));
  await page.getByRole('button', { name: 'Slå sammen filene', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Velg CSS-filen også');
  await page.getByLabel('Velg CSS-fil', { exact: true }).setInputFiles(upload('style.css', fixtureCss));
  await page.getByRole('button', { name: 'Slå sammen filene', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Last ned HTML-filen', exact: true })).toBeVisible();
  await expect(page.locator('.merge-notes')).toContainText('andre ressurser');
  expect(await page.evaluate(() => window.uploadedCodeRan)).toBeUndefined();
  await expect(page.locator('.merge-page img')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('files can be dropped, replaced and cleared without leaving an old download', async ({ page }, testInfo) => {
  await page.goto('#/samle-filer');
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(upload('index.html', fixtureHtml));
  const transfer = await page.evaluateHandle(text => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([text], 'dropped.css', { type: 'text/css' }));
    return transfer;
  }, fixtureCss);
  const cssSlot = page.locator('.merge-slot').filter({ has: page.getByRole('heading', { name: 'CSS', exact: true }) });
  await cssSlot.dispatchEvent('drop', { dataTransfer: transfer });
  await expect(cssSlot.locator('.merge-selected')).toContainText('dropped.css');
  const build = page.getByRole('button', { name: 'Slå sammen filene', exact: true });
  await build.click();
  await expect(page.locator('.merge-output')).toBeVisible();
  await page.getByLabel('Velg CSS-fil', { exact: true }).setInputFiles(upload('replacement.css', 'body { color: purple; }'));
  await expect(page.locator('.merge-output')).toBeHidden();
  await expect(cssSlot.locator('.merge-selected')).toContainText('replacement.css');
  await build.click();
  const result = await saveDownload(page, testInfo);
  expect(result.html).toContain('color: purple');
  expect(result.html).not.toContain('rgb(10, 100, 40)');
  await page.getByRole('button', { name: 'Fjern CSS-fil', exact: true }).click();
  await expect(cssSlot.locator('.merge-selected')).toHaveText('Ingen fil valgt.');
  await expect(page.locator('.merge-output')).toBeHidden();
  await page.getByRole('button', { name: 'Fjern alle filer', exact: true }).click();
  await expect(page.locator('.merge-selected')).toHaveText(['Ingen fil valgt.', 'Ingen fil valgt.', 'Ingen fil valgt.']);
  await expect(build).toBeDisabled();
});

test('file tool is accessible and fits a mobile screen', async ({ page }, testInfo) => {
  await page.goto('#/samle-filer');
  expect(await axeViolations(page)).toEqual([]);
  await page.getByLabel('Velg HTML-fil', { exact: true }).setInputFiles(upload('øvelse.html', fixtureHtml));
  await page.getByRole('button', { name: 'Slå sammen filene', exact: true }).click();
  expect(await axeViolations(page)).toEqual([]);
  await page.getByRole('heading', { name: 'Samle filer', exact: true }).focus();
  await page.screenshot({ path: testInfo.outputPath('file-merger-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Tab');
  await page.getByLabel('Velg HTML-fil', { exact: true }).focus();
  await expect(page.locator('label[for="merge-html"]')).toHaveCSS('outline-style', 'solid');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: testInfo.outputPath('file-merger-mobile.png'), fullPage: true });
});
