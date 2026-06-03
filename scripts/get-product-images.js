/**
 * Gets images for each product by loading product pages
 */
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
    const req = proto.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': BASE, 'Accept': 'image/*' }
    }, res => {
      if (res.statusCode === 200) {
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(dest); });
      } else { file.close(); fs.unlink(dest, () => {}); resolve(null); }
    });
    req.on('error', () => resolve(null));
    req.setTimeout(8000, () => { req.destroy(); resolve(null); });
  });
}

async function main() {
  // Load existing scraped products
  const existing = JSON.parse(fs.readFileSync(path.join(OUTPUT, 'products.json'), 'utf8'));
  const validProducts = existing.filter(p => p.name && !p.name.includes('Oops') && p.slug);
  console.log(`Processing ${validProducts.length} products for images...`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 },
  });

  const enriched = [];

  for (let i = 0; i < validProducts.length; i++) {
    const p = validProducts[i];
    console.log(`[${i+1}/${validProducts.length}] ${p.name}`);

    const page = await context.newPage();
    let images = [];

    try {
      await page.goto(`${BASE}/product/${p.slug}/`, {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });
      await page.waitForTimeout(1000);

      // Get ALL images on the page, filter to product images
      images = await page.evaluate(() => {
        const imgs = new Set();

        // Try various product image selectors
        const selectors = [
          '.woocommerce-product-gallery__image img',
          '.product-gallery__image img',
          '.product-image img',
          '.woocommerce-product-gallery img',
          '.single-product-image img',
          '#product-images img',
          '.product-photo img',
          '.product-img img',
          '[class*="gallery"] img',
          '[class*="product-img"] img',
          '.entry-content img',
          '.product img',
          // Generic - get all images from wc content
          '.post-type-product img',
          'figure img',
          // Ainak custom
          '.product-detail img',
          '.item-gallery img',
        ];

        for (const sel of selectors) {
          document.querySelectorAll(sel).forEach(img => {
            // Prefer data-large_image, then data-src, then src
            let src = img.getAttribute('data-large_image') ||
                      img.getAttribute('data-lazy-src') ||
                      img.getAttribute('data-src') ||
                      img.src;
            // Get largest from srcset
            const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
            if (srcset) {
              const entries = srcset.split(',').map(s => s.trim()).filter(Boolean);
              const last = entries[entries.length - 1]?.split(' ')[0];
              if (last?.startsWith('http')) src = last;
            }
            if (src && src.includes('wp-content') && src.includes('upload') && !src.includes('placeholder')) {
              // Remove size suffixes like -300x300
              const clean = src.replace(/-\d+x\d+\./, '.');
              imgs.add(clean);
            }
          });
        }

        return Array.from(imgs).slice(0, 5);
      });

      // Also try getting prices if we don't have them
      if (!p.price || p.price === 0) {
        const prices = await page.evaluate(() => {
          const els = document.querySelectorAll('.price .amount, .woocommerce-Price-amount, .product-price');
          const all = Array.from(els).map(el => parseFloat(el.textContent.replace(/[^\d.]/g, '')) || 0).filter(v => v > 0);
          return all;
        });
        if (prices.length > 0) {
          p.price = Math.max(...prices);
          if (prices.length > 1) p.salePrice = Math.min(...prices);
        }
      }
    } catch (err) {
      console.log(`  Timeout/error: ${err.message.slice(0, 50)}`);
    } finally {
      await page.close();
    }

    // Download images
    const localImages = [];
    for (let j = 0; j < images.length; j++) {
      const imgUrl = images[j];
      const ext = imgUrl.split('.').pop()?.split('?')[0]?.slice(0, 4) || 'jpg';
      const filename = `${p.slug}-${j}.${ext}`;
      const dest = path.join(IMG_DIR, filename);
      const result = await downloadImage(imgUrl, dest);
      if (result) {
        localImages.push(`/product-images/${filename}`);
      }
    }

    // If no local images downloaded, keep original URLs
    enriched.push({
      ...p,
      images: localImages.length > 0 ? localImages : images,
      localImages,
    });

    if (localImages.length > 0) {
      console.log(`  ✅ ${localImages.length} images downloaded`);
    } else {
      console.log(`  ⚠️  No images found`);
    }
  }

  await browser.close();

  fs.writeFileSync(
    path.join(OUTPUT, 'products-enriched.json'),
    JSON.stringify(enriched, null, 2)
  );
  const withImages = enriched.filter(p => p.images.length > 0);
  console.log(`\n✅ Done! ${enriched.length} products, ${withImages.length} with images`);
}

main().catch(err => { console.error(err); process.exit(1); });
