import { test, expect } from '@playwright/test';

test('Samspill shows one project at a time, chosen from a dropdown, starting on the first project', async ({ page }) => {
  // Seksjonslenken i toppmenyen starter alltid på det første prosjektet.
  await page.goto('#/combined/intermediate/project-sort');
  await page.goto('#/html/basic/intro');
  await page.getByRole('link', { name: 'Samspill' }).click();
  await expect(page).toHaveURL(/#\/combined\/basic\/project-profile$/);

  const select = page.getByRole('combobox', { name: 'Velg prosjekt' });
  await expect(select).toHaveValue('#/combined/basic/project-profile');
  await expect(page.locator('article.lesson')).toHaveCount(1);
  await expect(page.locator('.track')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/projects-top.png' });

  // Velg et annet prosjekt i menyen: bare det nye prosjektet vises.
  await select.selectOption('#/combined/intermediate/project-sort');
  await expect(page).toHaveURL(/#\/combined\/intermediate\/project-sort$/);
  await expect(page.locator('article.lesson')).toHaveCount(1);
  await expect(page.locator('.lesson-title')).toHaveText('Sorter et lite bibliotek');

  // Bunnen: velg nytt, til toppen og neste prosjekt.
  const bottom = page.locator('.project-bottom');
  await bottom.scrollIntoViewIfNeeded();
  await bottom.getByRole('button', { name: 'Velg et annet prosjekt' }).click();
  await expect(page.getByRole('combobox', { name: 'Velg prosjekt' })).toBeFocused();
  await bottom.getByRole('button', { name: /Til toppen/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  // Neste prosjekt er prosjektet rett etter det valgte i menyen.
  const following = await select.evaluate(node => node.options[node.selectedIndex + 1].value);
  await bottom.getByRole('link', { name: /Neste prosjekt/ }).click();
  await expect.poll(() => new URL(page.url()).hash).toBe(following);
  await expect(page.getByRole('combobox', { name: 'Velg prosjekt' })).toHaveValue(following);
  await expect(page.locator('article.lesson')).toHaveCount(1);
});
