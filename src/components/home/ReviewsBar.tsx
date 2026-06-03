export default function ReviewsBar() {
  const items = [
    { icon: '/review-icon-1.png', text: 'Premium Quality Products' },
    { icon: '/review-icon-2.png', text: 'Free Delivery In Pakistan' },
    { icon: '/review-icon-3.png', text: '7 Days Exchange or Return' },
    { icon: '/review-icon-4.png', text: '12K+ Reviews' },
  ];
  return (
    <section style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '14px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
        <ul style={{ display: 'flex', justifyContent: 'center', gap: 40, listStyle: 'none', flexWrap: 'wrap' }}>
          {items.map(item => (
            <li key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src={item.icon} alt={item.text} style={{ width: 36, height: 36, objectFit: 'contain' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
