import Link from 'next/link';

export default function TryOnPromo() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-[#242424] rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center gap-8 text-white">
        <div className="flex-1">
          <span className="inline-block bg-[#ba252f] text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider">
            NEW FEATURE
          </span>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            Virtual Try-On<br />
            <span className="text-[#ba252f]">Try Glasses at Home</span>
          </h2>
          <p className="text-gray-300 text-sm mb-5 max-w-md">
            Try any glasses on your face in real-time using your camera.
            Glasses lock perfectly to your face — move fast, they stay fixed.
            AI-powered MediaPipe face tracking technology.
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {['Real-time Tracking', 'Zero Drift', 'Any Face Shape', '100% Free'].map(f => (
              <span key={f} className="bg-white/10 text-xs px-3 py-1 rounded-full border border-white/20">{f}</span>
            ))}
          </div>
          <Link
            href="/tryon"
            className="inline-flex items-center gap-2 bg-[#ba252f] hover:bg-[#9e1f28] text-white font-bold px-8 py-3 rounded-lg transition-colors"
          >
            Try On Now — Free!
          </Link>
        </div>
        <div className="shrink-0 w-44 h-44 bg-white/5 rounded-2xl border border-white/10 flex flex-col items-center justify-center gap-2">
          <span className="text-5xl">👓</span>
          <p className="text-xs text-gray-400 text-center px-2">Live camera preview</p>
        </div>
      </div>
    </section>
  );
}
