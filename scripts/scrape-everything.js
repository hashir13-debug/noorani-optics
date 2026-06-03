/**
 * COMPLETE ainak.pk scraper - gets every single product from every page
 * Run: node scripts/scrape-everything.js
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const mongoose = require('mongoose');

const BASE = 'https://ainak.pk';
const IMG_DIR = path.join(__dirname, '..', 'public', 'product-images');
const MONGO = 'mongodb://localhost:27017/ainak-clone';
fs.mkdirSync(IMG_DIR, { recursive: true });

// ALL category pages on ainak.pk - comprehensive list with many pages each
const ALL_CATEGORIES = [
  // Main shop pages - up to 40 pages
  ...Array.from({length:40},(_,i)=>({ url:`${BASE}/shop/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Men eyeglasses
  ...Array.from({length:15},(_,i)=>({ url:`${BASE}/men-eyeglasses/${i?'page/'+(i+1)+'/':''}`, gender:'men', type:'eyeglasses' })),
  // Women eyeglasses
  ...Array.from({length:15},(_,i)=>({ url:`${BASE}/women-eyeglasses/${i?'page/'+(i+1)+'/':''}`, gender:'women', type:'eyeglasses' })),
  // Sunglasses
  ...Array.from({length:15},(_,i)=>({ url:`${BASE}/sunglasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'sunglasses' })),
  // Men sunglasses
  ...Array.from({length:10},(_,i)=>({ url:`${BASE}/men-sunglasses/${i?'page/'+(i+1)+'/':''}`, gender:'men', type:'sunglasses' })),
  // Women sunglasses
  ...Array.from({length:10},(_,i)=>({ url:`${BASE}/women-sunglasses/${i?'page/'+(i+1)+'/':''}`, gender:'women', type:'sunglasses' })),
  // Premium glasses
  ...Array.from({length:10},(_,i)=>({ url:`${BASE}/premium-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Premium sunglasses
  ...Array.from({length:10},(_,i)=>({ url:`${BASE}/premium-sunglasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'sunglasses' })),
  // Ray-Ban
  ...Array.from({length:8},(_,i)=>({ url:`${BASE}/ray-ban-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Gucci
  ...Array.from({length:6},(_,i)=>({ url:`${BASE}/gucci-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  { url:`${BASE}/gucci-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/gucci-sunglasses/page/2/`, gender:'unisex', type:'sunglasses' },
  // Prada
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/prada-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  { url:`${BASE}/prada-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/prada-sunglasses/page/2/`, gender:'unisex', type:'sunglasses' },
  // Tom Ford
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/tom-ford-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  { url:`${BASE}/tom-ford-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/tom-ford-sunglasses/page/2/`, gender:'unisex', type:'sunglasses' },
  // Oliver Peoples
  ...Array.from({length:4},(_,i)=>({ url:`${BASE}/oliver-peoples-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  { url:`${BASE}/oliver-peoples-sunglasses/`, gender:'unisex', type:'sunglasses' },
  // Versace
  { url:`${BASE}/versace-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/versace-sunglasses/`, gender:'unisex', type:'sunglasses' },
  // Mont Blanc
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/mont-blanc-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // David Beckham
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/david-beckham-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Hugo Boss
  ...Array.from({length:4},(_,i)=>({ url:`${BASE}/hugo-boss-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Cartier
  { url:`${BASE}/cartier-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/cartier-sunglasses/`, gender:'unisex', type:'sunglasses' },
  // Louis Vuitton
  { url:`${BASE}/louis-vuitton-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/louis-vuitton-sunglasses/page/2/`, gender:'unisex', type:'sunglasses' },
  // Photochromic
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/photochromic-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'photochromic' })),
  // Polarized
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/polarized-sunglasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'sunglasses' })),
  // By shape
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/round-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/square-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/rectangular-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/cat-eye-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'women', type:'eyeglasses' })),
  // Special types
  ...Array.from({length:5},(_,i)=>({ url:`${BASE}/transparent-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/blue-light-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/bifocal-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  ...Array.from({length:3},(_,i)=>({ url:`${BASE}/progressive-glasses/${i?'page/'+(i+1)+'/':''}`, gender:'unisex', type:'eyeglasses' })),
  // Moscot, Carrera, Maybach
  { url:`${BASE}/moscot-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/carrera-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/maybach-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/maybach-sunglasses/`, gender:'unisex', type:'sunglasses' },
  // Ralph Lauren, Dolce, Nike, Balenciaga
  { url:`${BASE}/ralph-lauren-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/dolce-gabbana-sunglasses/`, gender:'unisex', type:'sunglasses' },
  { url:`${BASE}/nike-glasses/`, gender:'unisex', type:'eyeglasses' },
  { url:`${BASE}/balenciaga-glasses/`, gender:'unisex', type:'eyeglasses' },
];

function detectBrand(name, slug) {
  const t = ((name||'') + ' ' + (slug||'')).toLowerCase();
  const brands = [
    ['Ray-Ban', ['ray-ban','rayban',' rb3',' rb4',' rb5',' rb6']],
    ['Gucci', ['gucci',' gg']],
    ['Prada', ['prada',' pr ',' ps ','prada-']],
    ['Tom Ford', ['tom ford','tom-ford',' tf ',' ft0',' ft1',' ft5',' ft6']],
    ['Oliver Peoples', ['oliver peoples','oliver-peoples']],
    ['Mont Blanc', ['mont blanc','mont-blanc','mb0']],
    ['David Beckham', ['david beckham','david-beckham','db1']],
    ['Hugo Boss', ['hugo boss','hugo-boss']],
    ['Versace', ['versace']],
    ['Cartier', ['cartier']],
    ['Louis Vuitton', ['louis vuitton','louis-vuitton']],
    ['Carrera', ['carrera']],
    ['Moscot', ['moscot','lemtosh']],
    ['Maybach', ['maybach']],
    ['Balenciaga', ['balenciaga']],
    ['Dolce & Gabbana', ['dolce','gabbana','dg6']],
    ['Nike', ['nike']],
    ['Ralph Lauren', ['ralph']],
    ['Romy', ['romy']],
    ['Ember', ['ember']],
    ['Fame', ['fame 3','fame-3']],
    ['Reality', ['reality']],
    ['Vision', ['vision 20']],
  ];
  for (const [brand, kws] of brands) {
    if (kws.some(k => t.includes(k))) return brand;
  }
  return '';
}

function dlImg(url, dest) {
  return new Promise(resolve => {
    if (!url || url.startsWith('data:') || fs.existsSync(dest)) return resolve(dest);
    const proto = url.startsWith('https') ? https : http;
    const f = fs.createWriteStream(dest);
    const req = proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': BASE } }, res => {
      if (res.statusCode === 200) {
        res.pipe(f);
        f.on('finish', () => { f.close(); resolve(dest); });
        f.on('error', () => { f.close(); try { fs.unlinkSync(dest); } catch {} resolve(null); });
      } else { f.close(); try { fs.unlinkSync(dest); } catch {} resolve(null); }
    });
    req.on('error', () => { try { fs.unlinkSync(dest); } catch {} resolve(null); });
    req.setTimeout(12000, () => { req.destroy(); resolve(null); });
  });
}

async function scrapePage(page, catInfo) {
  try {
    await page.goto(catInfo.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
    return await page.evaluate(() => {
      const seen = new Set(), prods = [];
      document.querySelectorAll('a[href*="/product/"]').forEach(a => {
        if (seen.has(a.href)) return;
        seen.add(a.href);
        const slug = a.href.split('/product/')[1]?.replace(/\//g, '');
        if (!slug) return;
        const c = a.closest('[class*="position-relative"]') || a.closest('li') || a.parentElement;
        const img = c?.querySelector('img[src*="wp-content"]') || c?.querySelector('img');
        const nameEl = c?.querySelector('h2,h3,[class*=title],[class*=name]');
        let name = nameEl ? nameEl.textContent.trim() : a.textContent.trim();
        if (!name || name.length < 3 || /^Rs\s|^[\d,]+$/.test(name)) return;
        name = name.replace(/\s+/g, ' ').trim().slice(0, 80);
        const amounts = [...(c?.querySelectorAll('[class*=amount],[class*=price] bdi') || [])];
        const prices = amounts.map(el => parseInt(el.textContent.replace(/[^\d]/g, '')) || 0).filter(Boolean);
        const price = prices.length ? Math.max(...prices) : 0;
        const salePrice = prices.length > 1 ? Math.min(...prices) : null;
        prods.push({ slug, href: a.href, name, price, salePrice, img: img?.src || '' });
      });
      return prods;
    });
  } catch { return []; }
}

async function getProductDetail(page, href) {
  try {
    await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1200);
    return await page.evaluate(() => {
      const imgs = [];
      document.querySelectorAll('[class*="gallery"] img, [class*="product-image"] img, .woocommerce-product-gallery img').forEach(img => {
        const src = img.getAttribute('data-large_image') || img.getAttribute('data-src') || img.src;
        if (src && src.includes('wp-content') && !imgs.includes(src)) imgs.push(src);
      });
      // Get prices
      const amounts = [...document.querySelectorAll('[class*=amount],[class*=price] bdi')];
      const prices = amounts.map(el => parseInt(el.textContent.replace(/[^\d]/g, '')) || 0).filter(Boolean);
      const price = prices.length ? Math.max(...prices) : 0;
      const salePrice = prices.length > 1 ? Math.min(...prices) : null;
      // Description
      const descEl = document.querySelector('[class*=description],[class*=tab-content],#tab-description,[itemprop=description]');
      const desc = descEl ? descEl.textContent.trim().slice(0, 500) : '';
      return { imgs, price, salePrice, desc };
    });
  } catch { return { imgs: [], price: 0, salePrice: null, desc: '' }; }
}

async function run() {
  console.log('=== AINAK.PK FULL SCRAPER ===');
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO);
  const col = mongoose.connection.db.collection('products');
  const existingSlugs = new Set((await col.find({}, { projection: { slug: 1 } }).toArray()).map(p => p.slug));
  console.log(`Already have ${existingSlugs.size} products in DB\n`);

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
  });
  const page = await ctx.newPage();

  // Phase 1: Collect all product stubs
  const newProducts = {}; // slug -> product
  let totalPages = 0, emptyPages = 0;

  for (const cat of ALL_CATEGORIES) {
    const prods = await scrapePage(page, cat);
    totalPages++;
    let newCount = 0;
    for (const p of prods) {
      if (!existingSlugs.has(p.slug) && !newProducts[p.slug]) {
        newProducts[p.slug] = { ...p, gender: cat.gender, type: cat.type };
        newCount++;
      }
    }
    if (prods.length === 0) {
      emptyPages++;
      if (emptyPages >= 3 && cat.url.includes('/page/')) break; // Stop paginating after 3 empty pages
    } else { emptyPages = 0; }

    const total = Object.keys(newProducts).length;
    if (prods.length > 0) {
      process.stdout.write(`\r[${totalPages}] ${cat.url.split('ainak.pk')[1].slice(0,40).padEnd(40)} → ${prods.length} found, ${newCount} new | Total new: ${total}   `);
    }
  }

  const slugsList = Object.keys(newProducts);
  console.log(`\n\nPhase 1 complete: ${slugsList.length} NEW products found\n`);

  if (slugsList.length === 0) {
    console.log('No new products found. DB might already be complete.');
    await browser.close();
    await mongoose.disconnect();
    return;
  }

  // Phase 2: Get product details + download images
  console.log('Phase 2: Getting product details and downloading images...\n');
  let imported = 0;

  for (let i = 0; i < slugsList.length; i++) {
    const slug = slugsList[i];
    const stub = newProducts[slug];

    // Get product detail page
    const detail = await getProductDetail(page, stub.href);

    // Use detail price if better
    const price = detail.price || stub.price || 5000;
    const salePrice = detail.salePrice || stub.salePrice || null;

    // Download images
    const imgSources = detail.imgs.length > 0 ? detail.imgs : (stub.img ? [stub.img] : []);
    const localImages = [];

    for (let j = 0; j < Math.min(imgSources.length, 5); j++) {
      const src = imgSources[j];
      if (!src || !src.startsWith('http')) continue;
      const ext = (src.split('.').pop()?.split('?')[0] || 'webp').slice(0, 4);
      const fname = `${slug}-${j}.${ext}`;
      const dest = path.join(IMG_DIR, fname);
      const dl = await dlImg(src, dest);
      if (dl) localImages.push(`/product-images/${fname}`);
    }

    // If no images from detail, try stub image
    if (localImages.length === 0 && stub.img && stub.img.startsWith('http')) {
      const ext = (stub.img.split('.').pop()?.split('?')[0] || 'webp').slice(0, 4);
      const fname = `${slug}-0.${ext}`;
      const dest = path.join(IMG_DIR, fname);
      const dl = await dlImg(stub.img, dest);
      if (dl) localImages.push(`/product-images/${fname}`);
    }

    const brand = detectBrand(stub.name, slug);
    const tags = [];
    if (brand) tags.push(brand.toLowerCase().replace(/[\s&]+/g, '-'));
    const sn = (slug + ' ' + stub.name + ' ' + stub.type).toLowerCase();
    if (sn.includes('sunglass')) tags.push('sunglasses');
    if (sn.includes('eyeglass') || stub.type === 'eyeglasses') tags.push('eyeglasses');
    if (sn.includes('photochromic') || stub.type === 'photochromic') tags.push('photochromic');
    if (sn.includes('polarized')) tags.push('polarized');
    if (sn.includes('wayfarer')) tags.push('wayfarer');
    if (sn.includes('aviator')) tags.push('aviator');
    if (sn.includes('round')) tags.push('round');
    if (sn.includes('cat-eye') || sn.includes('cat eye')) tags.push('cat-eye');
    if (sn.includes('transparent') || sn.includes('clear')) tags.push('transparent');
    if (sn.includes('blue')) tags.push('blue-light');
    const premBrands = ['gucci','prada','tom ford','cartier','versace','oliver peoples','louis vuitton','balenciaga','dolce'];
    if (premBrands.some(b => brand.toLowerCase().includes(b))) tags.push('premium');

    await col.insertOne({
      name: stub.name, slug, price, salePrice: salePrice || undefined,
      images: localImages, localImages,
      brand, tags: [...new Set(tags)], description: detail.desc || '',
      gender: stub.gender || 'unisex',
      isFeatured: premBrands.some(b => brand.toLowerCase().includes(b)),
      isActive: true, stock: 10,
      createdAt: new Date(), updatedAt: new Date(),
    });
    imported++;

    process.stdout.write(`\r[${i+1}/${slugsList.length}] ${stub.name.slice(0,40).padEnd(40)} | imgs:${localImages.length} | Imported:${imported}   `);
  }

  await browser.close();

  const total = await col.countDocuments();
  console.log(`\n\n=== COMPLETE ===`);
  console.log(`New products imported: ${imported}`);
  console.log(`Total products in DB: ${total}`);
  await mongoose.disconnect();
}

run().catch(e => { console.error('\nFATAL:', e.message); process.exit(1); });
