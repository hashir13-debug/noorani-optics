const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'scraped', 'zoom');
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    viewport: { width: 1440, height: 900 },
  });

  // ainak.pk zoomed sections
  const p1 = await ctx.newPage();
  await p1.goto('https://ainak.pk/', { waitUntil: 'networkidle', timeout: 30000 });
  await p1.waitForTimeout(2000);
  // Header area
  await p1.screenshot({ path: path.join(OUT, 'ainak-header.png'), clip: { x:0, y:0, width:1440, height:120 } });
  // First product section
  await p1.screenshot({ path: path.join(OUT, 'ainak-products1.png'), clip: { x:0, y:500, width:1440, height:500 } });
  // Contact lenses
  await p1.screenshot({ path: path.join(OUT, 'ainak-contact.png'), clip: { x:0, y:2000, width:1440, height:500 } });

  // Clone zoomed sections
  const p2 = await ctx.newPage();
  await p2.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await p2.waitForTimeout(2000);
  await p2.screenshot({ path: path.join(OUT, 'clone-header.png'), clip: { x:0, y:0, width:1440, height:120 } });
  await p2.screenshot({ path: path.join(OUT, 'clone-products1.png'), clip: { x:0, y:500, width:1440, height:500 } });
  await p2.screenshot({ path: path.join(OUT, 'clone-contact.png'), clip: { x:0, y:2000, width:1440, height:500 } });

  await browser.close();
  console.log('Zoom screenshots done!');
}
run().catch(console.error);
