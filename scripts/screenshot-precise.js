const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 5500 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  const OUT = path.join(__dirname, '..', 'scraped', 'detailed');

  // Premium Sunglasses section (section3) y=946
  await page.screenshot({ path: path.join(OUT, 'clone-section-premium.png'), clip: { x: 0, y: 946, width: 1440, height: 889 } });
  // Online Glasses section (section4) y=1834
  await page.screenshot({ path: path.join(OUT, 'clone-section-online.png'), clip: { x: 0, y: 1834, width: 1440, height: 910 } });
  // Contact Lenses section (section6) y=3653
  await page.screenshot({ path: path.join(OUT, 'clone-section-lenses.png'), clip: { x: 0, y: 3653, width: 1440, height: 751 } });

  console.log('Done');
  await browser.close();
}
run().catch(console.error);
