const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  const OUT = path.join(__dirname, '..', 'scraped', 'detailed');
  // section5 y=2744 - Sunglasses M&W
  await page.screenshot({ path: path.join(OUT, 'clone-section-mw.png'), clip: { x: 0, y: 2744, width: 1440, height: 910 } });
  console.log('Done');
  await browser.close();
}
run().catch(console.error);
