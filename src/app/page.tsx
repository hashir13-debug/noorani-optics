import HeroBanner from '@/components/home/HeroBanner';
import ReviewsBar from '@/components/home/ReviewsBar';
import ShopByCategory from '@/components/home/ShopByCategory';
import StaticProductSection from '@/components/home/StaticProductSection';
import ContactLensesSection from '@/components/home/ContactLensesSection';
import FaqSection from '@/components/home/FaqSection';
import { HOMEPAGE_SECTIONS } from '@/lib/ainak-data';

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <ReviewsBar />
      <ShopByCategory />
      {HOMEPAGE_SECTIONS.map(s => (
        <StaticProductSection
          key={s.heading}
          heading={s.heading}
          subheading={s.subheading}
          products={s.products}
          exploreHref={s.exploreHref}
          exploreLabel={s.exploreLabel}
        />
      ))}
      <ContactLensesSection />
      <FaqSection />
    </>
  );
}
