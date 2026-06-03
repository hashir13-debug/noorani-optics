const { chromium } = require('playwright');
const mongoose = require('mongoose');
const https = require('https'), http = require('http');
const fs = require('fs'), path = require('path');
const IMG_DIR = path.join(__dirname, '..', 'public', 'product-images');

function dlImg(url, dest) {
  return new Promise(res => {
    if (!url || fs.existsSync(dest)) return res(dest);
    const proto = url.startsWith('https') ? https : http;
    const f = fs.createWriteStream(dest);
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://ainak.pk' } }, r => {
      if (r.statusCode === 200) { r.pipe(f); f.on('finish', () => { f.close(); res(dest); }); }
      else { f.close(); try { fs.unlinkSync(dest); } catch {} res(null); }
    }).on('error', () => res(null)).setTimeout(10000, function() { this.destroy(); res(null); });
  });
}

function detectBrand(name, slug) {
  const t = ((name || '') + ' ' + (slug || '')).toLowerCase();
  if (t.includes('ray-ban') || t.includes('rayban')) return 'Ray-Ban';
  if (t.includes('gucci')) return 'Gucci';
  if (t.includes('prada')) return 'Prada';
  if (t.includes('tom ford') || t.includes('tom-ford')) return 'Tom Ford';
  if (t.includes('oliver peoples') || t.includes('oliver-peoples')) return 'Oliver Peoples';
  if (t.includes('mont blanc') || t.includes('mont-blanc')) return 'Mont Blanc';
  if (t.includes('david beckham') || t.includes('david-beckham')) return 'David Beckham';
  if (t.includes('hugo boss') || t.includes('hugo-boss')) return 'Hugo Boss';
  if (t.includes('versace')) return 'Versace';
  if (t.includes('cartier')) return 'Cartier';
  if (t.includes('louis vuitton') || t.includes('louis-vuitton')) return 'Louis Vuitton';
  if (t.includes('carrera')) return 'Carrera';
  if (t.includes('moscot')) return 'Moscot';
  if (t.includes('maybach')) return 'Maybach';
  if (t.includes('balenciaga')) return 'Balenciaga';
  if (t.includes('dolce') || t.includes('dg6')) return 'Dolce & Gabbana';
  if (t.includes('nike')) return 'Nike';
  if (t.includes('ralph')) return 'Ralph Lauren';
  if (t.includes('romy')) return 'Romy';
  if (t.includes('ember')) return 'Ember';
  if (t.includes('fame')) return 'Fame';
  if (t.includes('reality')) return 'Reality';
  return '';
}

const BASE = 'https://ainak.pk';
const cats = [
  ...Array.from({ length: 20 }, (_, i) => ({ url: `${BASE}/ray-ban-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 15 }, (_, i) => ({ url: `${BASE}/oliver-peoples-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 12 }, (_, i) => ({ url: `${BASE}/tom-ford-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 12 }, (_, i) => ({ url: `${BASE}/mont-blanc-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/prada-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/gucci-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/david-beckham-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/hugo-boss-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 6 }, (_, i) => ({ url: `${BASE}/versace-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/polarized-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/gucci-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/prada-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/tom-ford-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/louis-vuitton-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 6 }, (_, i) => ({ url: `${BASE}/oliver-peoples-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/photochromic-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'photochromic' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/men-eyeglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'men', t: 'eyeglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/women-eyeglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'women', t: 'eyeglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/men-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'men', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/women-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'women', t: 'sunglasses' })),
  ...Array.from({ length: 10 }, (_, i) => ({ url: `${BASE}/premium-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 6 }, (_, i) => ({ url: `${BASE}/premium-sunglasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'sunglasses' })),
  ...Array.from({ length: 8 }, (_, i) => ({ url: `${BASE}/transparent-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 6 }, (_, i) => ({ url: `${BASE}/round-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 5 }, (_, i) => ({ url: `${BASE}/blue-light-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 5 }, (_, i) => ({ url: `${BASE}/bifocal-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  ...Array.from({ length: 5 }, (_, i) => ({ url: `${BASE}/progressive-glasses/${i ? 'page/' + (i + 1) + '/' : ''}`, g: 'unisex', t: 'eyeglasses' })),
  { url: `${BASE}/moscot-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/carrera-sunglasses/`, g: 'unisex', t: 'sunglasses' },
  { url: `${BASE}/maybach-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/maybach-sunglasses/`, g: 'unisex', t: 'sunglasses' },
  { url: `${BASE}/dolce-gabbana-sunglasses/`, g: 'unisex', t: 'sunglasses' },
  { url: `${BASE}/nike-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/balenciaga-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/ralph-lauren-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/cartier-glasses/`, g: 'unisex', t: 'eyeglasses' },
  { url: `${BASE}/cartier-sunglasses/`, g: 'unisex', t: 'sunglasses' },
];

async function extractProducts(page) {
  return page.evaluate(() => {
    const seen = new Set(), all = [];
    document.querySelectorAll('a[href*="/product/"]').forEach(a => {
      if (seen.has(a.href)) return;
      seen.add(a.href);
      const slug = a.href.split('/product/')[1]?.replace(/\//g, '');
      if (!slug) return;
      const c = a.closest('[class*="position-relative"]') || a.closest('li') || a.parentElement;
      const img = c?.querySelector('img[src*="wp-content"]');
      const nameEl = c?.querySelector('h2,h3,[class*=title]');
      let name = nameEl ? nameEl.textContent.trim() : a.textContent.trim();
      if (!name || name.length < 3 || /^Rs[\s,\d]/.test(name)) return;
      name = name.replace(/\s+/g, ' ').trim().slice(0, 80);
      const amounts = [...(c?.querySelectorAll('[class*=amount],[class*=price] bdi') || [])];
      const prices = amounts.map(el => parseInt(el.textContent.replace(/[^\d]/g, '')) || 0).filter(Boolean);
      all.push({ slug, href: a.href, name, price: prices.length ? Math.max(...prices) : 0, salePrice: prices.length > 1 ? Math.min(...prices) : null, img: img?.src || '' });
    });
    return all;
  });
}

async function main() {
  await mongoose.connect('mongodb://localhost:27017/ainak-clone');
  const col = mongoose.connection.db.collection('products');
  const existingSlugs = new Set((await col.find({}, { projection: { slug: 1 } }).toArray()).map(p => p.slug));
  console.log('Starting with', existingSlugs.size, 'products in DB');

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' });
  const pg = await ctx.newPage();

  const newProds = {};
  let pagesDone = 0;

  for (const cat of cats) {
    try {
      await pg.goto(cat.url, { waitUntil: 'domcontentloaded', timeout: 18000 });
      await pg.waitForTimeout(1000);
      const prods = await extractProducts(pg);
      let newCnt = 0;
      for (const p of prods) {
        if (!existingSlugs.has(p.slug) && !newProds[p.slug]) {
          newProds[p.slug] = { ...p, gender: cat.g, type: cat.t };
          newCnt++;
        }
      }
      pagesDone++;
      if (prods.length > 0) {
        process.stdout.write('\r[' + pagesDone + '/' + cats.length + '] New found: ' + Object.keys(newProds).length + '  URL: ' + cat.url.split('ainak.pk')[1].slice(0, 40).padEnd(40) + '   ');
      }
    } catch {}
  }

  await browser.close();
  const newList = Object.values(newProds);
  console.log('\n\nFound', newList.length, 'new products. Importing...');

  let added = 0;
  for (const prod of newList) {
    let localImg = '';
    if (prod.img && prod.img.startsWith('http')) {
      const ext = (prod.img.split('.').pop() || 'webp').split('?')[0].slice(0, 4);
      const fname = prod.slug + '-0.' + ext;
      const dest = path.join(IMG_DIR, fname);
      const dl = await dlImg(prod.img, dest);
      if (dl) localImg = '/product-images/' + fname;
    }
    const brand = detectBrand(prod.name, prod.slug);
    const tags = [];
    if (brand) tags.push(brand.toLowerCase().replace(/[\s&]+/g, '-'));
    const sn = (prod.slug + ' ' + prod.type).toLowerCase();
    if (sn.includes('sunglass')) tags.push('sunglasses');
    if (sn.includes('polarized')) tags.push('polarized');
    if (sn.includes('photochromic')) tags.push('photochromic');
    if (sn.includes('wayfarer')) tags.push('wayfarer');
    if (sn.includes('aviator')) tags.push('aviator');
    const premBrands = ['gucci', 'prada', 'tom ford', 'cartier', 'versace', 'oliver peoples', 'louis vuitton', 'balenciaga'];
    if (premBrands.some(b => brand.toLowerCase().includes(b))) tags.push('premium');
    await col.insertOne({
      name: prod.name, slug: prod.slug,
      price: prod.price || 5000, salePrice: prod.salePrice || undefined,
      images: localImg ? [localImg] : [], brand, tags: [...new Set(tags)],
      gender: prod.gender || 'unisex',
      isFeatured: ['gucci', 'prada', 'tom ford', 'cartier', 'versace'].some(b => brand.toLowerCase().includes(b)),
      isActive: true, stock: 10, description: '',
      createdAt: new Date(), updatedAt: new Date(),
    });
    added++;
    process.stdout.write('\rImporting: ' + added + '/' + newList.length + '   ');
  }

  const total = await col.countDocuments();
  console.log('\n\nAdded:', added, '| TOTAL IN DB:', total);
  await mongoose.disconnect();
}

main().catch(e => { console.error('Error:', e.message); process.exit(1); });
