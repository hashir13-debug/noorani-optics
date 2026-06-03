// Playwright scraper for ainak.pk — gets exact product order per category
// Uses ainak.pk's custom theme selectors: .main-column-on-category, .loop-homepage-title, .loop-homepage-price
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const CATEGORIES = [
  { name: 'sunglasses',       url: 'https://ainak.pk/product-category/sunglasses/',           tag: 'sunglasses' },
  { name: 'sunglasses-men',   url: 'https://ainak.pk/product-category/sunglasses/sunglasses-for-men/',   tag: 'sunglasses-men' },
  { name: 'sunglasses-women', url: 'https://ainak.pk/product-category/sunglasses/sunglasses-for-women/', tag: 'sunglasses-women' },
  { name: 'eyeglasses',       url: 'https://ainak.pk/product-category/eyeglasses/',           tag: 'eyeglasses' },
  { name: 'eyeglasses-men',   url: 'https://ainak.pk/product-category/eyeglasses/eyeglasses-for-men/',   tag: 'eyeglasses-men' },
  { name: 'eyeglasses-women', url: 'https://ainak.pk/product-category/eyeglasses/eyeglasses-for-women/', tag: 'eyeglasses-women' },
  { name: 'photochromic',     url: 'https://ainak.pk/product-category/photochromic-glasses/', tag: 'photochromic' },
  { name: 'contact-lenses',   url: 'https://ainak.pk/product-category/contact-lenses/',       tag: 'contact-lenses' },
];

async function scrapeCategory(page, category) {
  const products = [];
  let pageNum = 1;
  while (true) {
    const url = pageNum === 1 ? category.url : `${category.url}page/${pageNum}/`;
    console.log(`  [${category.name}] page ${pageNum}: ${url}`);
    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
      if (!resp || resp.status() === 404) break;

      const pageProducts = await page.evaluate(() => {
        const items = [];
        const seen = new Set();
        // ainak.pk uses .main-column-on-category for each product card
        document.querySelectorAll('.main-column-on-category').forEach(el => {
          const link = el.querySelector('a[href*="/product/"]');
          if (!link) return;
          const href = (link.getAttribute('href') || '').trim();
          const m = href.match(/\/product\/([^/?#]+)/);
          const slug = m ? m[1] : '';
          if (!slug || seen.has(slug)) return;
          seen.add(slug);

          const nameEl = el.querySelector('.loop-homepage-title, h3, h2');
          const name = (nameEl && nameEl.textContent || '').trim();

          const priceEl = el.querySelector('.loop-homepage-price');
          const priceText = (priceEl && priceEl.textContent || '').trim().replace(/\s+/g, ' ');

          const imgEl = el.querySelector('img.img-fluid, img');
          const imgSrc = (imgEl && (imgEl.getAttribute('src') || imgEl.getAttribute('data-src'))) || '';

          // Badges like "Polarized", "New", "Premium"
          const badges = [];
          el.querySelectorAll('.label-span, .badge, .onsale').forEach(b => {
            const t = (b.textContent || '').trim();
            if (t) badges.push(t);
          });

          // Size/gender info
          const sizeEl = el.querySelector('.text-muted');
          const sizeText = (sizeEl && sizeEl.textContent || '').trim().replace(/\s+/g, ' ');

          if (slug && name) {
            items.push({ slug, name, priceText, imgSrc, badges, sizeText, href });
          }
        });
        return items;
      });

      if (pageProducts.length === 0) {
        console.log(`  No products found, stopping pagination`);
        break;
      }
      products.push(...pageProducts);
      console.log(`  Found ${pageProducts.length} products (total: ${products.length})`);

      // Check for next page
      const hasNext = await page.evaluate(() =>
        !!document.querySelector('.page-numbers .next, .next.page-numbers, a.next, .woocommerce-pagination .next')
      );
      if (!hasNext) break;
      pageNum++;
      if (pageNum > 30) break;
    } catch (err) {
      console.log(`  Error on page ${pageNum}: ${err.message}`);
      break;
    }
    await page.waitForTimeout(1000);
  }
  return products;
}

async function main() {
  console.log('Starting ainak.pk scraper (fixed selectors)...\n');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  const allData = {};
  for (const cat of CATEGORIES) {
    console.log(`\n=== ${cat.name} ===`);
    try {
      const products = await scrapeCategory(page, cat);
      allData[cat.name] = products;
      console.log(`  TOTAL: ${products.length}`);
    } catch (err) {
      console.log(`  FAILED: ${err.message}`);
      allData[cat.name] = [];
    }
  }
  await browser.close();

  const scraped = path.join(__dirname, '..', 'scraped');
  fs.mkdirSync(scraped, { recursive: true });
  fs.writeFileSync(path.join(scraped, 'ainak-categories.json'), JSON.stringify(allData, null, 2));

  // Build slug→tags mapping
  const slugTagMap = {};
  for (const [catName, products] of Object.entries(allData)) {
    const cat = CATEGORIES.find(c => c.name === catName);
    for (const p of products) {
      if (!slugTagMap[p.slug]) slugTagMap[p.slug] = [];
      if (!slugTagMap[p.slug].includes(cat.tag)) slugTagMap[p.slug].push(cat.tag);
    }
  }
  fs.writeFileSync(path.join(scraped, 'slug-tag-map.json'), JSON.stringify(slugTagMap, null, 2));

  // Print summary
  console.log('\n=== Final Summary ===');
  for (const [cat, prods] of Object.entries(allData)) {
    console.log(`\n${cat}: ${prods.length} products`);
    prods.slice(0, 5).forEach((p, i) => console.log(`  ${i+1}. ${p.name} (${p.slug}) — ${p.priceText}`));
  }
  const uniqueSlugs = Object.keys(slugTagMap).length;
  console.log(`\nTotal unique products across all categories: ${uniqueSlugs}`);
  console.log('Saved to scraped/ainak-categories.json and scraped/slug-tag-map.json');
}

main().catch(err => { console.error(err); process.exit(1); });
