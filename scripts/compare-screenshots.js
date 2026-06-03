const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '..', 'scraped', 'compare');
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
    viewport: { width: 1440, height: 900 },
  });

  // Screenshot ainak.pk
  console.log('Taking ainak.pk screenshot...');
  const p1 = await ctx.newPage();
  await p1.goto('https://ainak.pk/', { waitUntil: 'networkidle', timeout: 30000 });
  await p1.waitForTimeout(2000);
  await p1.screenshot({ path: path.join(OUT, 'ainak-pk.png'), fullPage: true });

  // Get full HTML of ainak.pk important sections
  const ainakData = await p1.evaluate(() => {
    const header = document.querySelector('header');
    const main = document.querySelector('#main, main, .site-main');
    const footer = document.querySelector('footer');
    const getStyle = el => el ? {
      bg: getComputedStyle(el).background.slice(0, 100),
      color: getComputedStyle(el).color,
      font: getComputedStyle(el).fontFamily.slice(0, 80),
      fontSize: getComputedStyle(el).fontSize,
    } : null;

    // Get ALL text content from homepage sections
    const sections = [];
    document.querySelectorAll('section, .elementor-section, .row:not(table .row)').forEach(s => {
      const text = s.innerText?.trim().slice(0, 300);
      if (text && text.length > 20) {
        sections.push({
          class: s.className.slice(0, 100),
          html: s.outerHTML.slice(0, 2000),
          text: text.slice(0, 200),
        });
      }
    });

    // Get header full HTML
    const headerHTML = header?.outerHTML?.slice(0, 15000) || '';
    const mainHTML = main?.innerHTML?.slice(0, 30000) || document.body.innerHTML.slice(0, 30000);

    return {
      title: document.title,
      headerHTML,
      mainHTML,
      sections: sections.slice(0, 15),
      headerStyle: getStyle(header),
      bodyStyle: getStyle(document.body),
    };
  });

  fs.writeFileSync(path.join(OUT, 'ainak-data.json'), JSON.stringify(ainakData, null, 2));

  // Screenshot our clone
  console.log('Taking localhost:3000 screenshot...');
  const p2 = await ctx.newPage();
  try {
    await p2.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 15000 });
    await p2.waitForTimeout(1000);
    await p2.screenshot({ path: path.join(OUT, 'clone.png'), fullPage: true });
    console.log('Clone screenshot done');
  } catch (e) {
    console.log('Clone not running:', e.message);
  }

  await browser.close();
  console.log('Done! Screenshots at:', OUT);
}

run().catch(console.error);
