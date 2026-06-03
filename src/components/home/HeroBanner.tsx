'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    desktop: '/banner-1-desktop.webp',
    mobile: '/banner-1-mobile.webp',
    link: '/sunglasses',
  },
  {
    desktop: '/banner-2-desktop.webp',
    mobile: '/banner-2-mobile.webp',
    link: '/eyeglasses',
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden bg-gray-100">
      <div className="relative">
        {slides.map((slide, i) => (
          <div
            key={i}
            className={`transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
          >
            <Link href={slide.link}>
              {/* Desktop */}
              <img
                src={slide.desktop}
                alt="Banner"
                className="hidden md:block w-full object-cover"
                style={{ maxHeight: 500 }}
              />
              {/* Mobile */}
              <img
                src={slide.mobile}
                alt="Banner"
                className="md:hidden w-full object-cover"
              />
            </Link>
          </div>
        ))}
      </div>

      {/* Arrows */}
      <button
        onClick={() => setCurrent(c => (c - 1 + slides.length) % slides.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all z-10"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={() => setCurrent(c => (c + 1) % slides.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all z-10"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all ${i === current ? 'w-6 h-2 bg-[#ba252f]' : 'w-2 h-2 bg-white/60'}`}
          />
        ))}
      </div>
    </section>
  );
}
