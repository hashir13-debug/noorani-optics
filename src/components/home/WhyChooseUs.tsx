export default function WhyChooseUs() {
  const features = [
    { icon: 'https://ainak.pk/wp-content/uploads/2024/09/delivery-icon-1.png', title: 'Free Delivery', desc: 'Free shipping all over Pakistan' },
    { icon: 'https://ainak.pk/wp-content/uploads/2024/09/7-days-exchange-or-return-1.png', title: '7 Days Return', desc: 'Free exchange & return' },
    { icon: 'https://ainak.pk/wp-content/uploads/2024/09/icon-1.png', title: 'Authentic Products', desc: '100% original & authentic' },
    { icon: 'https://ainak.pk/wp-content/uploads/2024/09/4-Star-s-1.png', title: 'Top Rated', desc: '1000+ happy customers' },
  ];

  return (
    <section className="bg-[#f7f7f7] py-10 mt-4">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map(f => (
            <div key={f.title} className="text-center">
              <img src={f.icon} alt={f.title} className="w-14 h-14 mx-auto mb-3 object-contain" />
              <h3 className="text-sm font-bold text-gray-800 mb-1">{f.title}</h3>
              <p className="text-xs text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
