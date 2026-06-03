const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // Start the dev server first - take screenshot of built version
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(2000);

  const out = path.join(__dirname, '..', 'scraped', 'detailed', 'clone-full.png');
  const pageH = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 1440, height: pageH });
  await page.screenshot({ path: out, fullPage: true });

  console.log('Screenshot saved to', out, '- page height:', pageH);
  await browser.close();
}
run().catch(console.error);
