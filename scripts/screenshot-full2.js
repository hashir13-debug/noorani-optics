const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  const OUT = path.join(__dirname, '..', 'scraped', 'detailed');

  // Get section positions
  const positions = await page.evaluate(() => {
    const result = {};
    document.querySelectorAll('section').forEach((s, i) => {
      const rect = s.getBoundingClientRect();
      result[`section${i}`] = { top: rect.top + window.scrollY, height: rect.height, class: s.className.slice(0, 50) };
    });
    return result;
  });

  console.log(JSON.stringify(positions, null, 2));

  await browser.close();
}
run().catch(console.error);
