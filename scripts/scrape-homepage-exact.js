const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const https = require('https');

const OUT = path.join(__dirname, '..', 'scraped', 'homepage-exact');
const IMG_OUT = path.join(__dirname, '..', 'public', 'hp-images');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(IMG_OUT, { recursive: true });

function dlImg(url, dest) {
  return new Promise(resolve => {
    if (!url || fs.existsSync(dest)) return resolve(dest);
    const proto = url.startsWith('https') ? https : require('http');
    const f = fs.createWriteStream(dest);
    const req = proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://ainak.pk' } }, res => {
      if (res.statusCode === 200) { res.pipe(f); f.on('finish', () => { f.close(); resolve(dest); }); }
      else { f.close(); fs.unlink(dest, () => {}); resolve(null); }
    });
    req.on('error', () => resolve(null));
    req.setTimeout(8000, () => { req.destroy(); resolve(null); });
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  await page.goto('https://ainak.pk/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Scrape ALL product sections
  const data = await page.evaluate(() => {
    const sections = [];
    document.querySelectorAll('section.sunglasses-section-homepage').forEach(sec => {
      const h = sec.querySelector('.section-heading h1, .section-heading h2')?.innerText?.trim() || '';
      const sub = sec.querySelector('.section-sub-heading p')?.innerText?.trim() || '';
      const exploreBtn = sec.querySelector('[class*="explore-homepage"]');
      const exploreText = exploreBtn?.innerText?.trim() || '';
      const exploreHref = exploreBtn?.href || '';

      const products = [];
      sec.querySelectorAll('.col-lg-3.col-md-4.col-12.position-relative').forEach(card => {
        const link = card.querySelector('a.product-link-homepage');
        const href = link?.href || '';
        const slug = href.split('/product/')[1]?.replace('/', '') || '';
        const img = card.querySelector('.text-center img');
        const imgSrc = img?.src || img?.getAttribute('data-src') || '';
        const name = card.querySelector('.loop-homepage-title span')?.innerText?.trim() || '';
        const price = card.querySelector('.loop-homepage-price strong')?.innerText?.trim() || '';

        // Get labels
        const labels = [];
        card.querySelectorAll('.label-span').forEach(l => {
          labels.push({ text: l.innerText.trim(), bg: l.style.backgroundColor, color: l.style.color });
        });

        // Try on button
        const tryOnBtn = card.querySelector('.cat-tryon-btn');
        const hasTryOn = !!tryOnBtn;

        if (name && imgSrc) {
          products.push({ href, slug, imgSrc, name, price, labels, hasTryOn });
        }
      });

      if (h) sections.push({ heading: h, subheading: sub, exploreText, exploreHref, products });
    });
    return sections;
  });

  // Download all product images
  for (const section of data) {
    for (const p of section.products) {
      if (p.imgSrc) {
        const ext = p.imgSrc.split('.').pop().split('?')[0].slice(0, 4) || 'jpg';
        const fname = (p.slug || p.name.replace(/\s+/g, '-').toLowerCase()) + '.' + ext;
        const dest = path.join(IMG_OUT, fname);
        const result = await dlImg(p.imgSrc, dest);
        p.localImg = result ? '/hp-images/' + fname : p.imgSrc;
      }
    }
  }

  // Also get shop-by-category data
  const cats = await page.evaluate(() => {
    const items = [];
    document.querySelectorAll('.shop-by-ctageory .hm-cat-outer').forEach(cat => {
      const link = cat.closest('a');
      const img = cat.querySelector('.catt-imgdid img');
      const text = cat.querySelector('.catt-imgdid-text')?.innerText?.trim() || '';
      items.push({ href: link?.href || '', imgSrc: img?.src || '', text });
    });
    return items;
  });

  // Also get hero banners
  const banners = await page.evaluate(() => {
    const items = [];
    document.querySelectorAll('.mobile-banner-main img, .dektop-banner-main img, .swiper-slide img[alt="Slider Image"]').forEach(img => {
      const src = img.src || img.getAttribute('data-src') || '';
      const link = img.closest('a');
      if (src && !items.find(i => i.src === src)) {
        items.push({ src, href: link?.href || '' });
      }
    });
    return items;
  });

  // Get contact lens products
  const lenses = await page.evaluate(() => {
    const items = [];
    document.querySelectorAll('section.sunglasses-section-homepage:last-of-type .col-lg-3, section.sunglasses-section-homepage:nth-last-of-type(2) .col-lg-3').forEach(card => {
      const link = card.querySelector('a');
      const img = card.querySelector('img');
      const name = card.querySelector('.loop-homepage-title span')?.innerText?.trim() || '';
      const price = card.querySelector('.loop-homepage-price strong')?.innerText?.trim() || '';
      if (name) items.push({ href: link?.href || '', imgSrc: img?.src || '', name, price });
    });
    return items.slice(0, 8);
  });

  fs.writeFileSync(path.join(OUT, 'sections.json'), JSON.stringify(data, null, 2));
  fs.writeFileSync(path.join(OUT, 'categories.json'), JSON.stringify(cats, null, 2));
  fs.writeFileSync(path.join(OUT, 'banners.json'), JSON.stringify(banners, null, 2));
  fs.writeFileSync(path.join(OUT, 'lenses.json'), JSON.stringify(lenses, null, 2));

  // Take detailed section screenshots
  await page.screenshot({ path: path.join(OUT, 'hero.png'), clip: { x:0, y:0, width:1440, height:500 } });

  const pageH = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 500; y < Math.min(pageH, 5000); y += 700) {
    await page.screenshot({ path: path.join(OUT, `section-${y}.png`), clip: { x:0, y, width:1440, height:700 } });
  }

  await browser.close();
  console.log('Done! Sections:', data.length, 'Products:', data.reduce((s,x)=>s+x.products.length,0));
  console.log('Categories:', cats.length, 'Banners:', banners.length);
}

run().catch(console.error);
