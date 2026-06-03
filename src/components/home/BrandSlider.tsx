import Link from 'next/link';

const brands = [
  { name: 'Ray-Ban', slug: 'ray-ban' },
  { name: 'Gucci', slug: 'gucci' },
  { name: 'Prada', slug: 'prada' },
  { name: 'Tom Ford', slug: 'tom-ford' },
  { name: 'Hugo Boss', slug: 'hugo-boss' },
  { name: 'Versace', slug: 'versace' },
  { name: 'Police', slug: 'police' },
  { name: 'Oakley', slug: 'oakley' },
  { name: 'Cartier', slug: 'cartier' },
  { name: 'Mont Blanc', slug: 'mont-blanc' },
  { name: 'Dior', slug: 'dior' },
  { name: 'Moscot', slug: 'moscot' },
  { name: 'Oliver Peoples', slug: 'oliver-peoples' },
  { name: 'David Beckham', slug: 'david-beckham' },
  { name: 'Maybach', slug: 'maybach' },
  { name: 'Carrera', slug: 'carrera' },
];

export default function BrandSlider() {
  return (
    <section className="py-10 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-lg font-bold text-gray-800 mb-5 text-center">Shop by Brand</h2>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
          {brands.map(brand => (
            <Link
              key={brand.slug}
              href={`/shop?brand=${brand.slug}`}
              className="border border-gray-200 rounded px-2 py-2.5 text-center text-xs font-semibold text-gray-600 hover:border-[#ba252f] hover:text-[#ba252f] hover:bg-red-50 transition-all"
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
