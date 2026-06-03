const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, '..', 'scraped', 'detailed');
fs.mkdirSync(OUT, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
  });

  // ---- ainak.pk ----
  console.log('Loading ainak.pk...');
  const p1 = await ctx.newPage();
  await p1.goto('https://ainak.pk/', { waitUntil: 'networkidle', timeout: 30000 });
  await p1.waitForTimeout(3000);
  await p1.screenshot({ path: path.join(OUT, 'ainak-full.png'), fullPage: true });
  console.log('ainak full screenshot saved');

  const styles = await p1.evaluate(() => {
    const g = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color, font: cs.fontFamily.slice(0,80), size: cs.fontSize, weight: cs.fontWeight, letterSpacing: cs.letterSpacing };
    };
    return {
      body: g('body'),
      header: g('header.header'),
      topBar: g('.header-top-bar'),
      logoImg: g('.logo a img'),
      navItem: g('.menu-main > li > a'),
      searchIcon: g('.header-right-icons, .search-icon, .d-flex.align-items-center'),
      productCard: g('.col-lg-3.col-md-4.col-12'),
      productImg: g('.col-lg-3 img'),
      productTitle: g('.loop-homepage-title span'),
      productPrice: g('.loop-homepage-price strong'),
      labelSpan: g('.label-span'),
      sectionH2: g('.sunglasses-section-homepage .section-heading h2'),
      sectionH2Strong: g('.sunglasses-section-homepage .section-heading h2 strong'),
      subHeading: g('.section-sub-heading p'),
      reviewsBar: g('.reviews-after-main-banner'),
      iconItem: g('.littile-banner-cions'),
      shopByCatHeading: g('.shop-by-ctageory .heading-text-homepagae'),
      catCircle: g('.hm-cat-outer'),
      catCircleImg: g('.catt-imgdid'),
      catCircleText: g('.catt-imgdid-text'),
      tryOnBtn: g('.cat-tryon-btn'),
      exploreBtn: g('[class*="explore-homepage"]'),
      footerMain: g('.footer-main'),
      footerSection: g('footer.site-footer'),
    };
  });
  fs.writeFileSync(path.join(OUT, 'styles.json'), JSON.stringify(styles, null, 2));

  const htmlBlocks = await p1.evaluate(() => {
    const g = s => document.querySelector(s)?.outerHTML?.slice(0,5000)||'';
    const ga = s => Array.from(document.querySelectorAll(s)).map(el=>el.outerHTML.slice(0,1000));
    return {
      topBar: g('.header-top-bar'),
      headerRight: g('.header-item.item-right'),
      reviewsBar: g('.reviews-after-main-banner'),
      shopByCat: g('.shop-by-ctageory'),
      firstProductSection: g('section.sunglasses-section-homepage'),
      singleCard: g('.col-lg-3.col-md-4.col-12.position-relative'),
      allExploreBtns: ga('[class*="explore-homepage"]'),
      footer: g('footer.site-footer'),
    };
  });
  fs.writeFileSync(path.join(OUT, 'html-blocks.json'), JSON.stringify(htmlBlocks, null, 2));

  // ---- clone ----
  console.log('Loading clone...');
  const p2 = await ctx.newPage();
  await p2.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await p2.waitForTimeout(3000);
  await p2.screenshot({ path: path.join(OUT, 'clone-full.png'), fullPage: true });
  console.log('clone screenshot saved');

  await browser.close();
  console.log('Done!');
}

run().catch(e => console.error(e.message));
