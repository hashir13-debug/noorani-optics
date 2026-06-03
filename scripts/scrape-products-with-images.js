const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const BASE = 'https://ainak.pk';
const OUTPUT = path.join(__dirname, '..', 'scraped');
const IMG_DIR = path.join(__dirname, '..', 'public', 'product-images');
fs.mkdirSync(IMG_DIR, { recursive: true });

function downloadImage(url, dest) {
  return new Promise((resolve) => {
    if (!url || url.startsWith('data:') || fs.existsSync(dest)) return resolve(dest);
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    const req = proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': BASE } }, res => {
      if (res.statusCode === 200) {
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(dest); });
        file.on('error', () => resolve(null));
      } else { file.close(); fs.unlink(dest, () => {}); resolve(null); }
    });
    req.on('error', () => { fs.unlink(dest, () => {}); resolve(null); });
    req.setTimeout(10000, () => { req.destroy(); resolve(null); });
  });
}

const CATEGORY_PAGES = [
  { url: `${BASE}/men-eyeglasses/`, gender: 'men', type: 'eyeglasses' },
  { url: `${BASE}/men-eyeglasses/page/2/`, gender: 'men', type: 'eyeglasses' },
  { url: `${BASE}/women-eyeglasses/`, gender: 'women', type: 'eyeglasses' },
  { url: `${BASE}/women-eyeglasses/page/2/`, gender: 'women', type: 'eyeglasses' },
  { url: `${BASE}/sunglasses/`, gender: 'unisex', type: 'sunglasses' },
  { url: `${BASE}/sunglasses/page/2/`, gender: 'unisex', type: 'sunglasses' },
  { url: `${BASE}/men-sunglasses/`, gender: 'men', type: 'sunglasses' },
  { url: `${BASE}/photochromic-glasses/`, gender: 'unisex', type: 'photochromic' },
  { url: `${BASE}/photochromic-glasses/page/2/`, gender: 'unisex', type: 'photochromic' },
  { url: `${BASE}/premium-glasses/`, gender: 'unisex', type: 'eyeglasses' },
  { url: `${BASE}/premium-glasses/page/2/`, gender: 'unisex', type: 'eyeglasses' },
  { url: `${BASE}/ray-ban-glasses/`, gender: 'unisex', type: 'eyeglasses' },
  { url: `${BASE}/gucci-glasses/`, gender: 'unisex', type: 'eyeglasses' },
  { url: `${BASE}/prada-glasses/`, gender: 'unisex', type: 'eyeglasses' },
  { url: `${BASE}/tom-ford-glasses/`, gender: 'unisex', type: 'eyeglasses' },
];

async function scrape() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    viewport: { width: 1366, height: 768 },
  });
  const page = await context.newPage();
  const allProducts = [];
  const seenSlugs = new Set();

  for (const catPage of CATEGORY_PAGES) {
    console.log(`Scraping: ${catPage.url}`);
    try {
      await page.goto(catPage.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(1500);

      const products = await page.evaluate(() => {
        const items = [];
        // WooCommerce product cards
        document.querySelectorAll('.product, li.product, .woocommerce-loop-product__link, article.product').forEach(el => {
          // Get product link
          const link = el.querySelector('a.woocommerce-loop-product__link, a[href*="/product/"]');
          if (!link) return;
          const href = link.href;
          const slug = href.split('/').filter(Boolean).pop() || '';
          if (!slug) return;

          // Get image
          const img = el.querySelector('img');
          let imgSrc = img?.getAttribute('data-large_image') ||
                       img?.getAttribute('data-src') ||
                       img?.getAttribute('srcset')?.split(' ')[0] ||
                       img?.src || '';

          // Get srcset - prefer larger image
          const srcset = img?.getAttribute('srcset') || img?.getAttribute('data-srcset') || '';
          if (srcset) {
            const parts = srcset.split(',').map(s => s.trim());
            const largest = parts[parts.length - 1]?.split(' ')[0];
            if (largest && largest.startsWith('http')) imgSrc = largest;
          }

          // Get name
          const name = el.querySelector('.woocommerce-loop-product__title, h2, .product-title')?.textContent?.trim() || '';

          // Get prices
          const salePriceEl = el.querySelector('.price ins .amount, .price ins bdi, ins .woocommerce-Price-amount');
          const regPriceEl = el.querySelector('.price del .amount, .price del bdi, del .woocommerce-Price-amount');
          const singlePriceEl = el.querySelector('.price .amount, .price bdi, .woocommerce-Price-amount');

          let price = 0, salePrice = null;
          if (salePriceEl && regPriceEl) {
            const reg = parseFloat(regPriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
            const sale = parseFloat(salePriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
            price = Math.max(reg, sale);
            salePrice = Math.min(reg, sale);
          } else if (singlePriceEl) {
            price = parseFloat(singlePriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
          }

          if (name && slug && href.includes('/product/')) {
            items.push({ name, slug, href, imgSrc, price, salePrice });
          }
        });
        return items;
      });

      console.log(`  Found ${products.length} products`);

      for (const p of products) {
        if (seenSlugs.has(p.slug)) continue;
        seenSlugs.add(p.slug);

        // Download image
        let localImg = '';
        if (p.imgSrc && p.imgSrc.startsWith('http')) {
          const ext = (p.imgSrc.split('.').pop()?.split('?')[0] || 'webp').slice(0, 4);
          const filename = `${p.slug}.${ext}`;
          const dest = path.join(IMG_DIR, filename);
          const downloaded = await downloadImage(p.imgSrc, dest);
          if (downloaded) localImg = `/product-images/${filename}`;
          else localImg = p.imgSrc;
        }

        allProducts.push({
          name: p.name,
          slug: p.slug,
          price: p.price || 0,
          salePrice: p.salePrice || null,
          images: localImg ? [localImg] : (p.imgSrc ? [p.imgSrc] : []),
          originalImages: p.imgSrc ? [p.imgSrc] : [],
          gender: catPage.gender,
          type: catPage.type,
          href: p.href,
        });
      }
    } catch (err) {
      console.error(`  Error: ${err.message}`);
    }
  }

  // Also get product detail images for top products
  console.log(`\nGetting detail images for ${Math.min(allProducts.length, 50)} products...`);
  for (let i = 0; i < Math.min(allProducts.length, 50); i++) {
    const p = allProducts[i];
    if (p.images.length > 0) continue; // already has image

    try {
      await page.goto(p.href, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(800);

      const detail = await page.evaluate(() => {
        const imgs = [];
        const priceEls = document.querySelectorAll('.price .amount, .woocommerce-Price-amount');
        let price = 0, salePrice = null;
        if (priceEls.length >= 2) {
          const a = parseFloat(priceEls[0].textContent.replace(/[^\d.]/g,'')) || 0;
          const b = parseFloat(priceEls[1].textContent.replace(/[^\d.]/g,'')) || 0;
          price = Math.max(a, b);
          salePrice = Math.min(a, b);
        } else if (priceEls[0]) {
          price = parseFloat(priceEls[0].textContent.replace(/[^\d.]/g,'')) || 0;
        }

        document.querySelectorAll('.woocommerce-product-gallery img, .product-gallery img').forEach(img => {
          const src = img.getAttribute('data-large_image') || img.getAttribute('data-src') || img.src;
          if (src && src.includes('wp-content') && !imgs.includes(src)) imgs.push(src);
        });
        return { imgs, price, salePrice };
      });

      if (detail.imgs.length > 0) {
        const ext = (detail.imgs[0].split('.').pop()?.split('?')[0] || 'webp').slice(0,4);
        const filename = `${p.slug}-detail.${ext}`;
        const dest = path.join(IMG_DIR, filename);
        await downloadImage(detail.imgs[0], dest);
        if (fs.existsSync(dest)) p.images = [`/product-images/${filename}`];
      }
      if (detail.price > 0) {
        p.price = detail.price;
        p.salePrice = detail.salePrice;
      }
    } catch {}
  }

  await browser.close();

  fs.writeFileSync(path.join(OUTPUT, 'products-with-images.json'), JSON.stringify(allProducts, null, 2));
  console.log(`\n✅ Done! ${allProducts.length} products scraped`);
  console.log(`Images saved to public/product-images/`);
}

scrape().catch(err => { console.error(err); process.exit(1); });
