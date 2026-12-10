// Screenshots of the live app for the README: opens a sample farm and captures each tab.
// Usage: node scripts/take-screenshots.mjs [baseUrl]   (writes docs/screenshots/*.png)
import { chromium } from 'playwright';

const base = process.argv[2] || 'https://ai-smart-adv-system.vercel.app';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
const shot = (name) => page.screenshot({ path: `docs/screenshots/${name}.png` });

await page.goto(base, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /sample farm/i }).first().click();
await page.getByRole('button', { name: 'Advisor' }).first().waitFor({ timeout: 90_000 });
await page.waitForTimeout(15_000);
await shot('today');

for (const [tab, name] of [['Advisor', 'advisor'], ['Prices', 'prices'], ['Weather', 'weather']]) {
  await page.getByRole('button', { name: tab }).first().click();
  await page.waitForTimeout(12_000);
  await shot(name);
}
if (process.env.ASK !== '0') {
  await page.getByRole('button', { name: 'Advisor' }).first().click();
  await page.getByRole('textbox').first().fill('When should I irrigate next?');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(30_000);
  await shot('advisor-answer');
}
await browser.close();
