import Link from 'next/link';

export default function PromoSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/sunglasses" className="block relative rounded-xl overflow-hidden group">
          <img
            src="https://ainak.pk/wp-content/uploads/2025/12/desktop-banner-premium-sunglasses-december-2025-1.webp"
            alt="Premium Sunglasses"
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
          <div className="absolute bottom-4 left-4">
            <span className="bg-[#ba252f] text-white text-xs font-bold px-3 py-1 rounded">Shop Sunglasses</span>
          </div>
        </Link>
        <Link href="/eyeglasses" className="block relative rounded-xl overflow-hidden group">
          <img
            src="https://ainak.pk/wp-content/uploads/2025/12/desktop-banner-premium-eyeglasses-december-2025-1.webp"
            alt="Premium Eyeglasses"
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
          <div className="absolute bottom-4 left-4">
            <span className="bg-[#ba252f] text-white text-xs font-bold px-3 py-1 rounded">Shop Eyeglasses</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
