const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  const OUT = path.join(__dirname, '..', 'scraped', 'detailed');

  // Product section 1 - Premium Sunglasses
  await page.screenshot({ path: path.join(OUT, 'clone-premium-sunglasses.png'), clip: { x: 0, y: 870, width: 1440, height: 700 } });
  // Product section 2 - Online Glasses
  await page.screenshot({ path: path.join(OUT, 'clone-online-glasses.png'), clip: { x: 0, y: 1570, width: 1440, height: 700 } });
  // Product section 3 - Sunglasses M&W
  await page.screenshot({ path: path.join(OUT, 'clone-sunglasses-mw.png'), clip: { x: 0, y: 2270, width: 1440, height: 700 } });
  // Contact Lenses
  await page.screenshot({ path: path.join(OUT, 'clone-contact-lenses.png'), clip: { x: 0, y: 2970, width: 1440, height: 700 } });

  console.log('Done');
  await browser.close();
}
run().catch(console.error);
