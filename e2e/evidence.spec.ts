import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const { JOB, STEP } = process.env;
const dir = `factory/jobs/${JOB}`;
const ev = JSON.parse(readFileSync(`${dir}/evidence.json`, 'utf8'));

test(`evidence ${JOB}`, async ({ page }) => {
  await page.goto(ev.page);
  const shot = `${dir}/evidence/${STEP}-${ev.name}.png`;
  await page.screenshot({ path: shot, fullPage: true });
  if (STEP === 'before') return;
  for (const c of ev.checks) {
    // With a row: inside that table row. Without one: the whole page.
    const scope = c.row ? page.getByRole('row', { name: c.row }) : page;
    await expect.soft(scope.getByText(c.text, { exact: true }))
      .toHaveCount(c.count);
  }
});
