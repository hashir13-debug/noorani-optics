import Link from 'next/link';

const categories = [
  {
    label: "Men's Glasses",
    href: '/eyeglasses/men',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/transparent-glasses-banner.webp',
  },
  {
    label: "Women's Glasses",
    href: '/eyeglasses/women',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/blue-light-banner.webp',
  },
  {
    label: 'Sunglasses',
    href: '/sunglasses',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/premium-sunglasses2.webp',
  },
  {
    label: 'Photochromic',
    href: '/photochromic',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/transition-glasses-.webp',
  },
  {
    label: 'Gucci',
    href: '/shop?brand=gucci',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/gucci-sunglasses-banner-image.webp',
  },
  {
    label: 'Cartier',
    href: '/shop?brand=cartier',
    img: 'https://ainak.pk/wp-content/uploads/2025/06/cartier-sunglasses-banner-image.webp',
  },
];

export default function CategoryGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-gray-800">Shop by Category</h2>
        <Link href="/shop" className="text-sm text-[#ba252f] font-medium hover:underline">View All →</Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map(cat => (
          <Link
            key={cat.href}
            href={cat.href}
            className="group relative rounded-xl overflow-hidden bg-gray-100 aspect-square hover:shadow-md transition-shadow"
          >
            <img
              src={cat.img}
              alt={cat.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-2 text-center">
              <p className="text-white text-xs font-semibold leading-tight">{cat.label}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
