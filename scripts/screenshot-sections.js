const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  const OUT = path.join(__dirname, '..', 'scraped', 'detailed');

  // Hero + top
  await page.screenshot({ path: path.join(OUT, 'clone-top.png'), clip: { x: 0, y: 0, width: 1440, height: 700 } });
  // First product section
  await page.screenshot({ path: path.join(OUT, 'clone-products1.png'), clip: { x: 0, y: 700, width: 1440, height: 700 } });
  // Second product section
  await page.screenshot({ path: path.join(OUT, 'clone-products2.png'), clip: { x: 0, y: 1400, width: 1440, height: 700 } });

  console.log('Done');
  await browser.close();
}
run().catch(console.error);
