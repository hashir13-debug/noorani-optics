// Debug scraper — inspect ainak.pk HTML structure
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function main() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  console.log('Navigating to ainak.pk/product-category/sunglasses/...');
  await page.goto('https://ainak.pk/product-category/sunglasses/', { waitUntil: 'networkidle', timeout: 60000 });

  const title = await page.title();
  console.log('Page title:', title);

  // Dump relevant HTML
  const bodyHTML = await page.evaluate(() => {
    // Try to find any product-like elements
    const selectors = [
      'li.product', '.product', '.product-item', '.wc-block-grid__product',
      '[class*="product"]', 'article', '.entry', '.shop-loop',
      'ul.products', 'div.products', '.woocommerce-loop-product'
    ];

    const found = {};
    for (const sel of selectors) {
      const els = document.querySelectorAll(sel);
      found[sel] = els.length;
    }

    // Get the main content area HTML (first 3000 chars)
    const main = document.querySelector('main, .site-main, #main, .woocommerce, .content-area, body');
    return {
      found,
      bodySnippet: main ? main.innerHTML.substring(0, 5000) : 'no main found',
      allClasses: [...new Set([...document.querySelectorAll('*')].slice(0, 200).flatMap(el => [...el.classList]))].filter(c => c.length > 2 && c.length < 30).join(', '),
    };
  });

  console.log('\n=== Elements found ===');
  console.log(JSON.stringify(bodyHTML.found, null, 2));

  console.log('\n=== CSS classes on page ===');
  console.log(bodyHTML.allClasses.substring(0, 1000));

  console.log('\n=== Body HTML snippet ===');
  console.log(bodyHTML.bodySnippet.substring(0, 3000));

  // Save full HTML
  const html = await page.content();
  fs.writeFileSync(path.join(__dirname, '..', 'scraped', 'ainak-debug.html'), html);
  console.log('\nFull HTML saved to scraped/ainak-debug.html');

  // Also try to get any product links
  const links = await page.evaluate(() => {
    return [...document.querySelectorAll('a[href]')]
      .map(a => a.getAttribute('href'))
      .filter(h => h && h.includes('/product/'))
      .slice(0, 20);
  });
  console.log('\n=== Product links found ===');
  console.log(links);

  await browser.close();
}

main().catch(err => { console.error(err); process.exit(1); });
