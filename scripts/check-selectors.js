const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
  });
  const page = await context.newPage();
  await page.goto('https://ainak.pk/men-eyeglasses/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Log all product-related elements
  const info = await page.evaluate(() => {
    const tags = {};
    ['li', 'div', 'article'].forEach(tag => {
      document.querySelectorAll(tag).forEach(el => {
        if (el.querySelector('img') && el.querySelector('a') && (
          el.className.includes('product') ||
          el.className.includes('item') ||
          el.className.includes('card') ||
          el.id.includes('product')
        )) {
          const key = `${tag}.${el.className.split(' ').slice(0,3).join('.')}`;
          tags[key] = (tags[key] || 0) + 1;
        }
      });
    });

    // Also get first few product-like elements
    const products = [];
    const allLinks = document.querySelectorAll('a[href*="/product/"]');
    allLinks.forEach(a => {
      const parent = a.closest('li, div.product, article, .product-item');
      if (parent && !products.find(p => p.html === parent.outerHTML.slice(0, 200))) {
        const img = parent.querySelector('img');
        const price = parent.querySelector('[class*="price"]');
        products.push({
          parentTag: parent.tagName,
          parentClass: parent.className.slice(0, 100),
          href: a.href,
          imgSrc: img?.src || img?.getAttribute('data-src') || '',
          imgClass: img?.className || '',
          priceText: price?.textContent?.trim().slice(0, 50) || '',
          html: parent.outerHTML.slice(0, 200),
        });
      }
    });

    return { tags, products: products.slice(0, 5) };
  });

  fs.writeFileSync(path.join(__dirname, '..', 'scraped', 'selectors.json'), JSON.stringify(info, null, 2));
  console.log('Element tags found:', JSON.stringify(info.tags, null, 2));
  console.log('\nFirst 5 products:', JSON.stringify(info.products, null, 2));
  await browser.close();
}

run().catch(console.error);
