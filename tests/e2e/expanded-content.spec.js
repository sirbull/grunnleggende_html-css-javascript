import { test, expect } from '@playwright/test';
import { axeViolations, currentLesson, lessonTitle, showResult } from './helpers.js';

test('JSON has a definition, a working example and a link to the lesson', async ({ page }) => {
  await page.goto('#/reference');
  await page.getByRole('searchbox').fill('JSON');
  await expect(page.locator('.reference-card').first()).toContainText('JavaScript Object Notation');
  await page.locator('.reference-card').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('JSON');
  await expect(page.locator('.reference-detail')).toContainText('JSON er tekst, ikke et JavaScript-objekt');
  await expect(page.getByRole('link', { name: 'JSON.parse()' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'JSON.stringify()' })).toBeVisible();
  await page.getByRole('button', { name: 'Prøv selv', exact: true }).click();
  const preview = page.frameLocator('iframe[title^="Resultat:"]');
  await expect(preview.locator('#resultat')).toHaveText('Skogsturen: 3 km');
  await page.getByRole('link', { name: /Gå til leksjonen/ }).click();
  await expect(lessonTitle(page)).toHaveText('JSON og lokal lagring');
  await expect(currentLesson(page).locator('.reading-step')).toHaveCount(5);
  const term = currentLesson(page).locator('[data-term="what-is-json"]').first();
  await term.click();
  await expect(page.getByRole('dialog')).toContainText('JavaScript Object Notation');
});

test('topic explanations appear for both searches and category filters', async ({page}) => {
  for (const [query, category, phrase] of [
    ['HTML','HTML','HyperText Markup Language'],
    ['CSS','CSS','Cascading Style Sheets'],
    ['JavaScript','JavaScript','programmeringsspråk'],
    ['DOM','DOM / Web API','Document Object Model'],
    ['universell utforming','Tilgjengelighet','ulike forutsetninger'],
  ]) {
    await page.goto('#/reference');
    await page.getByRole('searchbox').fill(query);
    await expect(page.locator('.category-overview')).toContainText(phrase);
    await expect(page.locator('.reference-card').first()).toContainText(phrase);
    await page.getByRole('searchbox').fill('');
    await page.getByRole('button',{name:category,exact:true}).click();
    await expect(page.locator('.category-overview')).toContainText(phrase);
    await page.locator('.category-overview a').click();
    await expect(page.getByRole('heading',{name:'Når bruker jeg dette?'})).toBeVisible();
  }
  await page.goto('#/reference/what-is-javascript');
  await expect(page.locator('.reference-detail')).toContainText('ikke en forkortelse');
  await page.goto('#/reference?category=html');
  expect(await axeViolations(page)).toEqual([]);
});

test('four new beginner cases have working interactions', async ({page}) => {
  let demo;
  await page.goto('#/combined/basic/project-counter');
  await expect(lessonTitle(page)).toHaveText('En teller med pluss og minus');demo=await showResult(page);
  await demo.getByRole('button',{name:'Én flere'}).click();await expect(demo.locator('output')).toHaveText('1');
  await demo.getByRole('button',{name:'Nullstill'}).click();await expect(demo.getByRole('button',{name:'Én færre'})).toBeDisabled();
  await page.goto('#/combined/basic/project-color');await expect(lessonTitle(page)).toHaveText('En fargevelger for et kort');demo=await showResult(page);
  await demo.getByRole('combobox').selectOption('hav');await expect(demo.locator('#kort')).toHaveClass('kort hav');
  await page.goto('#/combined/basic/project-tips');await expect(lessonTitle(page)).toHaveText('Et tips om gangen');demo=await showResult(page);
  await demo.getByRole('button',{name:'Forrige tips'}).click();await expect(demo.locator('#posisjon')).toHaveText('Tips 3 av 3');
  await page.goto('#/combined/basic/project-gallery');await expect(lessonTitle(page)).toHaveText('En liten bildevelger');demo=await showResult(page);
  await demo.getByRole('combobox').selectOption('2');await expect(demo.getByRole('img')).toHaveAttribute('alt','Tre mørkegrønne grantrær');await expect(demo.locator('figcaption')).toHaveText('Skog');
});

test('four new intermediate cases validate and update their models',async({page})=>{
  let demo;
  await page.goto('#/combined/intermediate/project-budget');await expect(lessonTitle(page)).toHaveText('En enkel budsjettkalkulator');demo=await showResult(page);
  await demo.getByRole('button',{name:'Beregn'}).click();await expect(demo.locator('#resultat')).toContainText('900');
  await page.goto('#/combined/intermediate/project-menu');await expect(lessonTitle(page)).toHaveText('En tilgjengelig mobilmeny');demo=await showResult(page);
  await demo.getByRole('button',{name:'Vis meny'}).click();await demo.getByRole('link',{name:'Rute',exact:true}).click();await expect(demo.locator('nav')).not.toBeVisible();await expect(demo.locator('#rute')).toBeFocused();
  await page.goto('#/combined/intermediate/project-faq');await expect(lessonTitle(page)).toHaveText('Spørsmål og svar med én åpen om gangen');demo=await showResult(page);
  await demo.locator('summary').nth(0).click();await demo.locator('summary').nth(1).click();await expect(demo.locator('details[open]')).toHaveCount(1);
  await page.goto('#/combined/intermediate/project-sort');await expect(lessonTitle(page)).toHaveText('Sorter et lite bibliotek');demo=await showResult(page);
  await demo.getByRole('combobox').selectOption('sider');await expect(demo.locator('li').first()).toContainText('Årstider');
});

test('four new advanced cases handle state, filters, URLs and modal editing',async({page})=>{
  let demo;
  await page.goto('#/combined/advanced/project-cart');await expect(lessonTitle(page)).toHaveText('En handlekurv uten betaling');demo=await showResult(page);
  await demo.getByRole('button',{name:'Legg til Notatbok'}).click();await demo.getByRole('button',{name:'Legg til Penn'}).click();await expect(demo.locator('#sum')).toContainText('60');
  await demo.getByRole('button',{name:'Tøm kurven'}).click();await expect(demo.locator('#kurv li')).toHaveCount(0);
  await page.goto('#/combined/advanced/project-pagination');await expect(lessonTitle(page)).toHaveText('Søk, filter og sideinndeling');demo=await showResult(page);
  await demo.getByRole('button',{name:'Neste side'}).click();await expect(demo.locator('#status')).toContainText('Side 2 av 3');
  await demo.getByRole('searchbox').fill('ingen slike');await expect(demo.locator('#status')).toContainText('0 treff');await expect(demo.getByRole('button',{name:'Neste side'})).toBeDisabled();
  await page.goto('#/combined/advanced/project-bookmarks');await expect(lessonTitle(page)).toHaveText('En lokal leseliste');demo=await showResult(page);
  await demo.getByRole('textbox',{name:'Tittel',exact:true}).fill('Eksempel');await demo.getByRole('textbox',{name:'Nettadresse'}).fill('https://example.com');await demo.getByRole('button',{name:'Lagre lenke'}).click();await expect(demo.getByRole('link',{name:'Eksempel'})).toHaveAttribute('href','https://example.com');
  await page.goto('#/combined/advanced/project-edit-dialog');await expect(lessonTitle(page)).toHaveText('Rediger et kort i en modal dialog');demo=await showResult(page);
  await demo.getByRole('button',{name:'Rediger prosjekt',exact:true}).click();await demo.getByRole('textbox',{name:'Prosjektnavn'}).fill('Turguide');await demo.getByRole('button',{name:'Avbryt',exact:true}).click();await expect(demo.locator('#navn')).toHaveText('Filmside');
  await demo.getByRole('button',{name:'Rediger prosjekt',exact:true}).click();await demo.getByRole('textbox',{name:'Prosjektnavn'}).fill('Turguide');await demo.getByRole('button',{name:'Lagre',exact:true}).click();await expect(demo.locator('#navn')).toHaveText('Turguide');await expect(demo.getByRole('button',{name:'Rediger prosjekt',exact:true})).toBeFocused();
});

test('dice, stopwatch and notes projects work', async ({ page }) => {
  let demo;
  await page.goto('#/combined/basic/project-dice');
  await expect(lessonTitle(page)).toHaveText('Kast en terning');
  demo = await showResult(page);
  await demo.getByRole('button', { name: 'Kast terningen' }).click();
  await demo.getByRole('button', { name: 'Kast terningen' }).click();
  await expect(demo.locator('#terning')).toHaveText(/^[1-6]$/);
  await expect(demo.locator('#historikk')).toHaveText(/^Dine kast: [1-6], [1-6]$/);

  await page.goto('#/combined/intermediate/project-stopwatch');
  await expect(lessonTitle(page)).toHaveText('En stoppeklokke');
  demo = await showResult(page);
  await expect(demo.getByRole('button', { name: 'Pause' })).toBeDisabled();
  await demo.getByRole('button', { name: 'Start' }).click();
  await expect(demo.getByRole('button', { name: 'Start' })).toBeDisabled();
  await expect(demo.locator('#tid')).not.toHaveText('0,0 s');
  await demo.getByRole('button', { name: 'Pause' }).click();
  await expect(demo.locator('#tid')).toHaveText(/^\d+,\d s$/);
  await demo.getByRole('button', { name: 'Nullstill' }).click();
  await expect(demo.locator('#tid')).toHaveText('0,0 s');

  await page.goto('#/combined/intermediate/project-notes');
  await expect(lessonTitle(page)).toHaveText('En notatlapp som husker');
  demo = await showResult(page);
  await demo.getByRole('textbox', { name: 'Skriv et notat' }).fill('Kjøp melk');
  await expect(demo.locator('#melding')).toHaveText('Lagret.');
  await demo.getByRole('button', { name: 'Slett notatet' }).click();
  await expect(demo.getByRole('textbox', { name: 'Skriv et notat' })).toHaveValue('');
  await expect(demo.getByRole('textbox', { name: 'Skriv et notat' })).toBeFocused();
});

test('a reference article shows practical examples and opens a project about the same topic', async ({ page }) => {
  await page.goto('#/reference');
  await page.getByRole('searchbox').fill('hvordan lager jeg en lenke');
  await page.locator('.reference-card').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('<a>');
  await expect(page.getByRole('heading', { name: 'Eksempler i praksis' })).toBeVisible();
  await expect(page.locator('.reference-example h3').first()).toBeVisible();
  await expect(page.locator('.reference-project h2')).toHaveText('Lenkesamling for en klubb');
  await page.getByRole('button', { name: 'Prøv selv', exact: true }).click();
  const preview = page.frameLocator('iframe[title^="Resultat:"]');
  await expect(preview.getByRole('link', { name: 'Treningstider' })).toBeVisible();
  expect(await axeViolations(page)).toEqual([]);
});
