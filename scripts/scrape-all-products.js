/**
 * Comprehensive Ainak.pk Product Scraper
 * Scrapes ALL products from all category pages and imports to MongoDB
 * Run: node scripts/scrape-all-products.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const mongoose = require('mongoose');

const BASE = 'https://ainak.pk';
const SCRAPED_DIR = path.join(__dirname, '..', 'scraped');
const IMG_DIR = path.join(__dirname, '..', 'public', 'product-images');
const OUTPUT_FILE = path.join(SCRAPED_DIR, 'all-products.json');
const MONGODB_URI = 'mongodb://localhost:27017/ainak-clone';

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(SCRAPED_DIR, { recursive: true });

// ─── Brand detection ────────────────────────────────────────────────────────
function detectBrand(name, slug) {
  const text = ((name || '') + ' ' + (slug || '')).toLowerCase();
  const brandMap = [
    ['Ray-Ban',        ['ray-ban', 'rayban', ' rb ', '-rb-', 'rb3', 'rb4', 'rb5', 'rb6', 'rb7']],
    ['Gucci',          ['gucci', ' gg']],
    ['Prada',          ['prada', ' pr ', ' ps ', '-pr-', '-ps-']],
    ['Tom Ford',       ['tom ford', 'tom-ford', ' tf ', '-tf-', ' ft0', '-ft0']],
    ['Oliver Peoples', ['oliver peoples', 'oliver-peoples', ' op ']],
    ['Mont Blanc',     ['mont blanc', 'mont-blanc', 'montblanc', ' mb0', '-mb-']],
    ['David Beckham',  ['david beckham', 'david-beckham', 'db1']],
    ['Hugo Boss',      ['hugo boss', 'hugo-boss', ' boss ']],
    ['Versace',        ['versace']],
    ['Oakley',         ['oakley']],
    ['Police',         ['police']],
    ['Cartier',        ['cartier']],
    ['Carrera',        ['carrera']],
    ['Moscot',         ['moscot', 'lemtosh']],
    ['Maybach',        ['maybach']],
    ['Ralph Lauren',   ['ralph lauren', 'ralph-lauren']],
    ['Reality',        ['reality']],
    ['Vision',         ['vision']],
    ['Fame',           ['fame']],
    ['Romy',           ['romy']],
    ['Ember',          ['ember']],
  ];
  for (const [brand, keywords] of brandMap) {
    if (keywords.some(kw => text.includes(kw))) return brand;
  }
  return '';
}

// ─── Tag detection ───────────────────────────────────────────────────────────
function detectTags(name, slug, gender, type, brand) {
  const text = ((name || '') + ' ' + (slug || '')).toLowerCase();
  const tags = [];
  if (brand) tags.push(brand.toLowerCase().replace(/\s+/g, '-'));
  if (gender && gender !== 'unisex') tags.push(gender);
  if (type) tags.push(type);
  if (text.includes('sunglass')) tags.push('sunglasses');
  if (text.includes('eyeglass') || text.includes('optical')) tags.push('eyeglasses');
  if (text.includes('photochromic')) tags.push('photochromic');
  if (text.includes('polarized')) tags.push('polarized');
  if (text.includes('blue light') || text.includes('bluelight')) tags.push('blue-light');
  if (text.includes('round')) tags.push('round');
  if (text.includes('cat eye') || text.includes('cat-eye')) tags.push('cat-eye');
  if (text.includes('aviator')) tags.push('aviator');
  if (text.includes('wayfarer')) tags.push('wayfarer');
  if (text.includes('square')) tags.push('square');
  if (text.includes('bifocal')) tags.push('bifocal');
  if (text.includes('progressive')) tags.push('progressive');
  if (text.includes('transparent')) tags.push('transparent');
  if (text.includes('premium')) tags.push('premium');
  const premiumBrands = ['gucci', 'prada', 'tom ford', 'cartier', 'versace', 'oliver peoples'];
  if (premiumBrands.some(b => (brand || '').toLowerCase().includes(b))) tags.push('premium');
  return [...new Set(tags)].filter(Boolean);
}

function detectGender(name, slug, catGender) {
  const text = ((name || '') + ' ' + (slug || '')).toLowerCase();
  if (text.includes('women') || text.includes('ladies') || text.includes('female')) return 'women';
  if (text.includes('men') || text.includes('gents') || text.includes('male')) return 'men';
  return catGender || 'unisex';
}

// ─── Image download ───────────────────────────────────────────────────────────
function downloadImage(url, dest) {
  return new Promise((resolve) => {
    if (!url || url.startsWith('data:')) return resolve(null);
    if (fs.existsSync(dest)) return resolve(dest); // skip already downloaded
    const proto = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    const req = proto.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': BASE,
        'Accept': 'image/webp,image/avif,image/*,*/*',
      }
    }, res => {
      if (res.statusCode === 200) {
        res.pipe(file);
        file.on('finish', () => { file.close(); resolve(dest); });
        file.on('error', () => { file.close(); try { fs.unlinkSync(dest); } catch {} resolve(null); });
      } else {
        file.close();
        try { fs.unlinkSync(dest); } catch {}
        resolve(null);
      }
    });
    req.on('error', () => { try { fs.unlinkSync(dest); } catch {} resolve(null); });
    req.setTimeout(15000, () => { req.destroy(); resolve(null); });
  });
}

// ─── All pages to scrape ──────────────────────────────────────────────────────
function buildPageList() {
  const pages = [];

  // Main shop pages
  for (let i = 1; i <= 25; i++) {
    const url = i === 1 ? `${BASE}/shop/` : `${BASE}/shop/page/${i}/`;
    pages.push({ url, gender: 'unisex', type: 'eyeglasses', category: 'shop' });
  }

  // Category pages
  const categories = [
    { slug: 'men-eyeglasses',      gender: 'men',    type: 'eyeglasses',   maxPages: 5 },
    { slug: 'women-eyeglasses',    gender: 'women',  type: 'eyeglasses',   maxPages: 5 },
    { slug: 'sunglasses',          gender: 'unisex', type: 'sunglasses',   maxPages: 5 },
    { slug: 'men-sunglasses',      gender: 'men',    type: 'sunglasses',   maxPages: 3 },
    { slug: 'women-sunglasses',    gender: 'women',  type: 'sunglasses',   maxPages: 3 },
    { slug: 'premium-glasses',     gender: 'unisex', type: 'eyeglasses',   maxPages: 5 },
    { slug: 'premium-sunglasses',  gender: 'unisex', type: 'sunglasses',   maxPages: 3 },
    { slug: 'photochromic-glasses',gender: 'unisex', type: 'photochromic', maxPages: 3 },
    { slug: 'ray-ban-glasses',     gender: 'unisex', type: 'eyeglasses',   maxPages: 3 },
    { slug: 'gucci-glasses',       gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'prada-glasses',       gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'tom-ford-glasses',    gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'oliver-peoples-glasses', gender: 'unisex', type: 'eyeglasses', maxPages: 2 },
    { slug: 'mont-blanc-glasses',  gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'david-beckham-glasses', gender: 'men',  type: 'eyeglasses',   maxPages: 2 },
    { slug: 'hugo-boss-glasses',   gender: 'men',    type: 'eyeglasses',   maxPages: 2 },
    { slug: 'polarized-sunglasses',gender: 'unisex', type: 'sunglasses',   maxPages: 3 },
    { slug: 'transparent-glasses', gender: 'unisex', type: 'eyeglasses',   maxPages: 3 },
    { slug: 'blue-light-glasses',  gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'round-glasses',       gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'cat-eye-glasses',     gender: 'women',  type: 'eyeglasses',   maxPages: 2 },
    { slug: 'bifocal-glasses',     gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
    { slug: 'progressive-glasses', gender: 'unisex', type: 'eyeglasses',   maxPages: 2 },
  ];

  for (const cat of categories) {
    for (let i = 1; i <= cat.maxPages; i++) {
      const url = i === 1 ? `${BASE}/${cat.slug}/` : `${BASE}/${cat.slug}/page/${i}/`;
      pages.push({ url, gender: cat.gender, type: cat.type, category: cat.slug });
    }
  }

  return pages;
}

// ─── Scrape product cards from a listing page ──────────────────────────────
async function scrapeListingPage(page, catInfo) {
  try {
    await page.goto(catInfo.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    // Wait for content or Sucuri to pass
    await page.waitForTimeout(2000);

    // Check if we got blocked or got a 404
    const title = await page.title();
    if (title.includes('Sucuri') || title.includes('Access Denied') || title.includes('Security')) {
      console.log(`  Blocked by Sucuri, waiting...`);
      await page.waitForTimeout(5000);
    }

    // Wait for products to load
    try {
      await page.waitForSelector('.products li.product, ul.products .product, .woocommerce ul.products', { timeout: 8000 });
    } catch {
      // page might not have products or might be 404
    }

    const products = await page.evaluate(() => {
      const items = [];
      const seen = new Set();

      // Try multiple selectors for product cards
      const productEls = document.querySelectorAll(
        'ul.products li.product, .products .product, .woocommerce-loop-product, article.product'
      );

      productEls.forEach(el => {
        // Get link
        const link = el.querySelector('a.woocommerce-loop-product__link, a[href*="/product/"]');
        if (!link) return;
        const href = link.href || '';
        if (!href.includes('/product/')) return;

        const slug = href.replace(/\/$/, '').split('/').pop() || '';
        if (!slug || seen.has(slug)) return;
        seen.add(slug);

        // Get image - try multiple attributes
        const img = el.querySelector('img');
        let imgSrc = '';
        if (img) {
          // Try srcset first (usually higher quality)
          const srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
          if (srcset) {
            const parts = srcset.split(',').map(s => s.trim()).filter(Boolean);
            const largest = parts[parts.length - 1]?.split(' ')[0];
            if (largest && largest.startsWith('http')) imgSrc = largest;
          }
          if (!imgSrc) {
            imgSrc = img.getAttribute('data-large_image') ||
                     img.getAttribute('data-src') ||
                     img.getAttribute('data-original') ||
                     img.src || '';
          }
        }

        // Get name
        const name = el.querySelector(
          '.woocommerce-loop-product__title, h2.product-title, h2, .product-name'
        )?.textContent?.trim() || '';

        // Get prices - handle sale vs regular
        const salePriceEl = el.querySelector('.price ins .amount, .price ins bdi, ins .woocommerce-Price-amount');
        const regPriceEl  = el.querySelector('.price del .amount, .price del bdi, del .woocommerce-Price-amount');
        const singleEl    = el.querySelector('.price .amount, .price bdi, .woocommerce-Price-amount');

        let price = 0, salePrice = null;
        if (salePriceEl && regPriceEl) {
          const reg  = parseFloat(regPriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
          const sale = parseFloat(salePriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
          price     = Math.max(reg, sale);
          salePrice = Math.min(reg, sale);
          if (salePrice === price) salePrice = null;
        } else if (singleEl) {
          price = parseFloat(singleEl.textContent.replace(/[^\d.]/g, '')) || 0;
        }

        if (name && slug) {
          items.push({ name, slug, href, imgSrc, price, salePrice });
        }
      });
      return items;
    });

    return products;
  } catch (err) {
    console.log(`  Error scraping ${catInfo.url}: ${err.message}`);
    return [];
  }
}

// ─── Visit individual product page for gallery + details ──────────────────
async function scrapeProductDetail(page, href) {
  try {
    await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(1500);

    try {
      await page.waitForSelector('.woocommerce-product-gallery, .product', { timeout: 8000 });
    } catch {}

    const detail = await page.evaluate(() => {
      // Gallery images
      const galleryImgs = [];
      document.querySelectorAll(
        '.woocommerce-product-gallery__image img, .woocommerce-product-gallery img, .product-gallery img, .flex-viewport img'
      ).forEach(img => {
        const src = img.getAttribute('data-large_image') ||
                    img.getAttribute('data-src') ||
                    img.getAttribute('data-original') ||
                    img.src || '';
        if (src && src.includes('http') && !src.startsWith('data:') && !galleryImgs.includes(src)) {
          galleryImgs.push(src);
        }
      });

      // Thumbnail from main image if gallery empty
      if (galleryImgs.length === 0) {
        const main = document.querySelector('.woocommerce-product-gallery__image img, .product img');
        if (main) {
          const src = main.getAttribute('data-large_image') || main.src;
          if (src && src.includes('http')) galleryImgs.push(src);
        }
      }

      // Price
      let price = 0, salePrice = null;
      const salePriceEl = document.querySelector('.price ins .amount, .price ins bdi');
      const regPriceEl  = document.querySelector('.price del .amount, .price del bdi');
      const singleEl    = document.querySelector('.price .amount, .price bdi, .woocommerce-Price-amount');

      if (salePriceEl && regPriceEl) {
        const reg  = parseFloat(regPriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
        const sale = parseFloat(salePriceEl.textContent.replace(/[^\d.]/g, '')) || 0;
        price     = Math.max(reg, sale);
        salePrice = Math.min(reg, sale);
        if (salePrice === price) salePrice = null;
      } else if (singleEl) {
        price = parseFloat(singleEl.textContent.replace(/[^\d.]/g, '')) || 0;
      }

      // Description
      const descEl = document.querySelector(
        '.woocommerce-product-details__short-description, .product-short-description, [itemprop="description"]'
      );
      const desc = descEl?.innerText?.trim() || '';

      return { galleryImgs, price, salePrice, desc };
    });

    return detail;
  } catch (err) {
    return { galleryImgs: [], price: 0, salePrice: null, desc: '' };
  }
}

// ─── MongoDB schemas ──────────────────────────────────────────────────────────
const ProductSchema = new mongoose.Schema({
  name: String, slug: String, description: String,
  price: Number, salePrice: Number, images: [String],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  brand: String, frameShape: String, frameColor: [String],
  material: String, gender: String, stock: Number,
  sku: String, tags: [String], isFeatured: Boolean, isActive: Boolean,
}, { timestamps: true });

const CategorySchema = new mongoose.Schema({
  name: String, slug: String, description: String,
  image: String, isActive: Boolean, order: Number,
}, { timestamps: true });

const Product  = mongoose.models.Product  || mongoose.model('Product',  ProductSchema);
const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('=== Ainak.pk Comprehensive Scraper ===\n');

  const allPages = buildPageList();
  console.log(`Total pages to scrape: ${allPages.length}`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
    locale: 'en-US',
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    },
  });

  const page = await context.newPage();

  // ── Phase 1: Collect all product stubs from listing pages ──────────────────
  console.log('\n[Phase 1] Scraping listing pages...\n');
  const allProducts = {};   // slug -> product object
  let listingPagesScraped = 0;
  let listingPagesEmpty   = 0;

  for (const catInfo of allPages) {
    const products = await scrapeListingPage(page, catInfo);
    listingPagesScraped++;

    if (products.length === 0) {
      listingPagesEmpty++;
      // If 3+ consecutive empty pages for same category slug, skip remaining
    } else {
      let newCount = 0;
      for (const p of products) {
        if (!allProducts[p.slug]) {
          allProducts[p.slug] = {
            ...p,
            gender:   catInfo.gender,
            type:     catInfo.type,
            category: catInfo.category,
            galleryImgs: [],
            localImages: [],
          };
          newCount++;
        }
      }
      console.log(`[${listingPagesScraped}/${allPages.length}] ${catInfo.url} → ${products.length} products (${newCount} new, total: ${Object.keys(allProducts).length})`);
    }

    // Small delay between pages
    await page.waitForTimeout(500);
  }

  const slugList = Object.keys(allProducts);
  console.log(`\nTotal unique products collected: ${slugList.length}`);

  // ── Phase 2: Visit each product page for gallery + details ─────────────────
  console.log('\n[Phase 2] Scraping individual product pages...\n');
  let detailCount = 0;

  for (const slug of slugList) {
    const p = allProducts[slug];
    detailCount++;

    if (detailCount % 10 === 0) {
      console.log(`  [${detailCount}/${slugList.length}] Processing: ${slug}`);
    }

    try {
      const detail = await scrapeProductDetail(page, p.href);
      if (detail.price > 0) {
        p.price     = detail.price;
        p.salePrice = detail.salePrice;
      }
      if (detail.desc) p.desc = detail.desc;
      p.galleryImgs = detail.galleryImgs;
    } catch (err) {
      console.log(`  Error on detail page for ${slug}: ${err.message}`);
    }

    // Small delay
    await page.waitForTimeout(300);
  }

  await browser.close();
  console.log(`\nDetail pages scraped: ${detailCount}`);

  // ── Phase 3: Download images ───────────────────────────────────────────────
  console.log('\n[Phase 3] Downloading images...\n');
  let imgCount = 0;

  for (const slug of slugList) {
    const p = allProducts[slug];
    const localImages = [];

    // Build list of image URLs: gallery first, then thumbnail
    const imageUrls = [...(p.galleryImgs || [])];
    if (p.imgSrc && p.imgSrc.startsWith('http') && !imageUrls.includes(p.imgSrc)) {
      imageUrls.push(p.imgSrc);
    }

    for (let i = 0; i < imageUrls.length; i++) {
      const rawUrl = imageUrls[i];
      if (!rawUrl || !rawUrl.startsWith('http')) continue;

      // Determine extension
      const urlWithoutQuery = rawUrl.split('?')[0];
      const extMatch = urlWithoutQuery.match(/\.(webp|jpg|jpeg|png|gif|svg)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : 'webp';

      const filename = `${slug}-${i}.${ext}`;
      const dest = path.join(IMG_DIR, filename);
      const webPath = `/product-images/${filename}`;

      if (fs.existsSync(dest)) {
        localImages.push(webPath);
        continue;
      }

      const downloaded = await downloadImage(rawUrl, dest);
      if (downloaded) {
        localImages.push(webPath);
        imgCount++;
      }
    }

    p.localImages = localImages;
    p.images = localImages.length > 0 ? localImages : (p.imgSrc ? [p.imgSrc] : []);
  }

  console.log(`Images downloaded: ${imgCount}`);

  // ── Phase 4: Build final product list ─────────────────────────────────────
  console.log('\n[Phase 4] Building final product list...\n');
  const finalProducts = [];

  for (const slug of slugList) {
    const p = allProducts[slug];
    const brand  = detectBrand(p.name, slug);
    const gender = detectGender(p.name, slug, p.gender);
    const tags   = detectTags(p.name, slug, gender, p.type, brand);

    let price = p.price || 0;
    let salePrice = (p.salePrice && p.salePrice > 0 && p.salePrice < price) ? p.salePrice : null;

    // Default price if missing
    if (price === 0) {
      const premiumBrands = ['gucci', 'prada', 'cartier', 'tom ford', 'versace', 'oliver peoples'];
      price = premiumBrands.some(b => (brand || '').toLowerCase().includes(b)) ? 45000 : 5500;
    }

    finalProducts.push({
      name:        p.name,
      slug,
      price,
      salePrice,
      images:      p.images || [],
      localImages: p.localImages || [],
      desc:        p.desc || '',
      tags,
      brand,
      gender,
      type:        p.type || 'eyeglasses',
      href:        p.href,
    });
  }

  // Save to file
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalProducts, null, 2));
  console.log(`Saved ${finalProducts.length} products to scraped/all-products.json`);

  // ── Phase 5: Import to MongoDB ────────────────────────────────────────────
  console.log('\n[Phase 5] Importing to MongoDB...\n');

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Ensure categories exist
    const catDefs = [
      { name: "Men's Eyeglasses",    slug: 'mens-eyeglasses',   order: 1 },
      { name: "Women's Eyeglasses",  slug: 'womens-eyeglasses', order: 2 },
      { name: 'Sunglasses',          slug: 'sunglasses',        order: 3 },
      { name: 'Photochromic Glasses',slug: 'photochromic',      order: 4 },
      { name: 'Premium Glasses',     slug: 'premium',           order: 5 },
      { name: 'Ray-Ban',             slug: 'ray-ban',           order: 6 },
      { name: 'Gucci',               slug: 'gucci',             order: 7 },
      { name: 'Tom Ford',            slug: 'tom-ford',          order: 8 },
      { name: 'Prada',               slug: 'prada',             order: 9 },
      { name: 'Oliver Peoples',      slug: 'oliver-peoples',    order: 10 },
      { name: 'Polarized Sunglasses',slug: 'polarized',         order: 11 },
      { name: 'Blue Light Glasses',  slug: 'blue-light',        order: 12 },
    ];

    const catMap = {};
    for (const def of catDefs) {
      const cat = await Category.findOneAndUpdate(
        { slug: def.slug },
        { ...def, isActive: true },
        { upsert: true, new: true }
      );
      catMap[def.slug] = cat._id;
    }
    console.log(`Categories ensured: ${Object.keys(catMap).length}`);

    const premiumBrands = ['Ray-Ban', 'Gucci', 'Prada', 'Tom Ford', 'Cartier', 'Versace', 'Oliver Peoples', 'Mont Blanc'];
    let imported = 0, updated = 0;

    for (const p of finalProducts) {
      // Determine category
      let catSlug = 'mens-eyeglasses';
      if (p.type === 'sunglasses') catSlug = 'sunglasses';
      else if (p.type === 'photochromic') catSlug = 'photochromic';
      else if (p.gender === 'women') catSlug = 'womens-eyeglasses';

      const brand = p.brand;
      if (brand === 'Ray-Ban') catSlug = 'ray-ban';
      else if (brand === 'Gucci') catSlug = 'gucci';
      else if (brand === 'Tom Ford') catSlug = 'tom-ford';
      else if (brand === 'Prada') catSlug = 'prada';
      else if (brand === 'Oliver Peoples') catSlug = 'oliver-peoples';

      const catId = catMap[catSlug] || catMap['mens-eyeglasses'];

      // Frame shape detection
      const nameLower = p.name.toLowerCase();
      let frameShape = 'rectangular';
      if (nameLower.includes('round'))   frameShape = 'round';
      if (nameLower.includes('aviator')) frameShape = 'aviator';
      if (nameLower.includes('wayfarer'))frameShape = 'wayfarer';
      if (nameLower.includes('cat'))     frameShape = 'cat-eye';
      if (nameLower.includes('square'))  frameShape = 'square';

      const doc = {
        name:        p.name,
        slug:        p.slug,
        description: p.desc || '',
        price:       p.price,
        salePrice:   p.salePrice || undefined,
        images:      p.images,
        category:    catId,
        brand:       p.brand || '',
        frameShape,
        gender:      p.gender || 'unisex',
        stock:       10,
        sku:         p.slug,
        tags:        p.tags || [],
        isFeatured:  premiumBrands.includes(p.brand),
        isActive:    true,
      };

      const result = await Product.updateOne(
        { slug: p.slug },
        { $set: doc },
        { upsert: true }
      );

      if (result.upsertedCount > 0) imported++;
      else if (result.modifiedCount > 0) updated++;
    }

    console.log(`\nMongoDB import complete:`);
    console.log(`  New products inserted: ${imported}`);
    console.log(`  Existing products updated: ${updated}`);
    console.log(`  Total processed: ${finalProducts.length}`);

    await mongoose.disconnect();
  } catch (err) {
    console.error('MongoDB error:', err.message);
    console.log('(Products saved to JSON — you can import later)');
  }

  console.log('\n=== DONE ===');
  console.log(`Total products scraped: ${finalProducts.length}`);
  console.log(`Images downloaded: ${imgCount}`);
  console.log(`Output: scraped/all-products.json`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
