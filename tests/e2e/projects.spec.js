import { test, expect } from '@playwright/test';

test('Samspill shows one project at a time, with a picker on top and choices at the bottom', async ({ page }) => {
  await page.goto('#/combined/basic/project-profile');
  const picker = page.getByRole('navigation', { name: 'Velg et prosjekt' });
  await expect(picker).toBeVisible();
  await expect(page.locator('article.lesson')).toHaveCount(1);
  await expect(picker.locator('a[aria-current]')).toHaveText(/profil/i);
  await page.screenshot({ path: 'test-results/projects-top.png' });

  // Velg et annet prosjekt øverst: bare det nye prosjektet vises.
  await picker.getByRole('link', { name: /bibliotek/ }).click();
  await expect(page).toHaveURL(/#\/combined\/intermediate\/project-sort$/);
  await expect(page.locator('article.lesson')).toHaveCount(1);
  await expect(page.locator('.lesson-title')).toHaveText('Sorter et lite bibliotek');

  // Bunnen: neste prosjekt, velg nytt og til toppen.
  const bottom = page.locator('.project-bottom');
  await bottom.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/projects-bottom.png' });
  await bottom.getByRole('button', { name: 'Velg et annet prosjekt' }).click();
  await expect(page.locator('#project-picker-title')).toBeFocused();
  await bottom.getByRole('button', { name: /Til toppen/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await bottom.getByRole('link', { name: /Neste prosjekt/ }).click();
  await expect(page).toHaveURL(/#\/combined\/advanced\/project-calculator$/);
  await expect(page.locator('article.lesson')).toHaveCount(1);
});
