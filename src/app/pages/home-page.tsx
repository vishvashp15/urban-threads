import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router";
import { ProductCard } from "../components/product-card";
import { ChevronLeft, ChevronRight, CheckCircle, X } from "lucide-react";

const BANNERS = [
  {
    title: "Big Fashion Sale",
    subtitle: "Up to 70% off on Shoes & Clothes",
    tag: "🔥 Limited Time Offer",
    cta: "Shop Now",
    link: "/products",
    bg: "linear-gradient(120deg, #0d47a1 0%, #1565c0 40%, #2874f0 100%)",
    image: null,
    emoji: "👟",
    accent: "#fde047",
    particles: ["👟", "👠", "👗", "👕", "🛍️"],
  },
  {
    title: "Women's Collection",
    subtitle: "New arrivals — Dresses, Heels & More",
    tag: "✨ New Arrivals",
    cta: "Explore Women",
    link: "/products?gender=womens",
    bg: "linear-gradient(120deg, #880e4f 0%, #c2185b 45%, #e91e8c 100%)",
    image: "/women.jpg",
    emoji: "👗",
    accent: "#fce4ec",
    particles: ["👗", "👠", "💄", "👜", "💍"],
  },
  {
    title: "Men's Trending",
    subtitle: "Style that speaks for itself",
    tag: "🆕 New Season",
    cta: "Shop Men",
    link: "/products?gender=mens",
    bg: "linear-gradient(120deg, #bf360c 0%, #e64a19 45%, #ff6d00 100%)",
    image: "/men.jpg",
    emoji: "👕",
    accent: "#fff3e0",
    particles: ["👕", "👟", "🧢", "🕶️", "⌚"],
  },
];

const CATEGORIES = [
  { label: "Men's Shoes",    icon: "👟", link: "/products?category=shoes&gender=mens",    color: "#e3f2fd", border: "#2874f0" },
  { label: "Women's Shoes",  icon: "👠", link: "/products?category=shoes&gender=womens",  color: "#fce4ec", border: "#e91e8c" },
  { label: "Men's Clothes",  icon: "👕", link: "/products?category=clothes&gender=mens",  color: "#fff3e0", border: "#ff6d00" },
  { label: "Women's Clothes",icon: "👗", link: "/products?category=clothes&gender=womens",color: "#f3e5f5", border: "#9c27b0" },
  { label: "All Shoes",      icon: "🥿", link: "/products?category=shoes",               color: "#e8f5e9", border: "#4caf50" },
  { label: "All Clothes",    icon: "🧥", link: "/products?category=clothes",             color: "#fff8e1", border: "#ffc107" },
];

export function HomePage() {
  const location = useLocation();
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBanner, setActiveBanner] = useState(0);
  const [animDir, setAnimDir] = useState<"left" | "right">("right");
  const [animating, setAnimating] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{ show: boolean; orderId?: number }>({
    show: !!(location.state as any)?.orderSuccess,
    orderId: (location.state as any)?.orderId,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
        const response = await fetch(`${API_BASE}/api/products`);
        const data = await response.json();
        if (response.ok && data.success) setFeaturedProducts(data.data.slice(0, 8));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => goTo("right"), 4500);
  };

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [activeBanner]);

  const goTo = (dir: "left" | "right", idx?: number) => {
    if (animating) return;
    setAnimDir(dir);
    setAnimating(true);
    setTimeout(() => {
      setActiveBanner((prev) => {
        if (idx !== undefined) return idx;
        return dir === "right" ? (prev + 1) % BANNERS.length : (prev - 1 + BANNERS.length) % BANNERS.length;
      });
      setAnimating(false);
    }, 420);
  };

  const banner = BANNERS[activeBanner];

  return (
    <div className="min-h-screen" style={{ background: "#f1f3f6" }}>
      <style>{`
        @keyframes slideInRight  { from { opacity:0; transform:translateX(60px);  } to { opacity:1; transform:translateX(0); } }
        @keyframes slideInLeft   { from { opacity:0; transform:translateX(-60px); } to { opacity:1; transform:translateX(0); } }
        @keyframes slideOutRight { from { opacity:1; transform:translateX(0); } to { opacity:0; transform:translateX(-60px); } }
        @keyframes slideOutLeft  { from { opacity:1; transform:translateX(0); } to { opacity:0; transform:translateX(60px);  } }
        @keyframes floatUp   { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-18px) rotate(8deg)} }
        @keyframes floatUp2  { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-12px) rotate(-6deg)} }
        @keyframes zoomIn    { from{opacity:0;transform:scale(0.7)} to{opacity:1;transform:scale(1)} }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmerBg { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes pulse2    { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }
        .banner-in-right  { animation: slideInRight  0.42s cubic-bezier(.4,0,.2,1) forwards; }
        .banner-in-left   { animation: slideInLeft   0.42s cubic-bezier(.4,0,.2,1) forwards; }
        .banner-out-right { animation: slideOutRight 0.42s cubic-bezier(.4,0,.2,1) forwards; }
        .banner-out-left  { animation: slideOutLeft  0.42s cubic-bezier(.4,0,.2,1) forwards; }
      `}</style>

      {/* Order Success Toast */}
      {orderSuccess.show && (
        <div
          className="fixed top-20 left-1/2 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl"
          style={{
            transform: "translateX(-50%)",
            background: "linear-gradient(135deg,#15803d,#16a34a)",
            animation: "fadeInDown 0.5s cubic-bezier(.34,1.56,.64,1)",
            minWidth: 300,
          }}
        >
          <CheckCircle className="w-6 h-6 text-white flex-shrink-0" />
          <div className="text-white">
            <p className="font-black text-sm">Order Placed Successfully! 🎉</p>
            <p className="text-green-200 text-xs">Order #{orderSuccess.orderId} confirmed</p>
          </div>
          <button onClick={() => setOrderSuccess({ show: false })}
            className="ml-auto text-white/70 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Hero Banner Slider ── */}
      <section className="max-w-7xl mx-auto px-4 pt-4">
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{ background: banner.bg, minHeight: 280, transition: "background 0.6s ease" }}
        >
          {/* Animated background shimmer */}
          <div className="absolute inset-0 opacity-10"
            style={{
              background: "linear-gradient(45deg,#fff 0%,transparent 50%,#fff 100%)",
              backgroundSize: "400% 400%",
              animation: "shimmerBg 6s ease infinite",
            }}
          />

          {/* Content */}
          <div
            key={activeBanner}
            className={animating ? (animDir === "right" ? "banner-out-left" : "banner-out-right") : (animDir === "right" ? "banner-in-right" : "banner-in-left")}
          >
            <div className="flex items-center justify-between px-8 md:px-14 py-10 md:py-14 gap-6">

              {/* Left Text */}
              <div className="text-white flex-1 min-w-0 z-10">
                <span
                  className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4"
                  style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", animation: "fadeUp 0.5s ease 0.1s both" }}
                >
                  {banner.tag}
                </span>
                <h1
                  className="text-3xl md:text-5xl font-black leading-tight mb-3"
                  style={{ animation: "fadeUp 0.5s ease 0.2s both", textShadow: "0 2px 16px rgba(0,0,0,0.2)" }}
                >
                  {banner.title}
                </h1>
                <p
                  className="text-base md:text-lg opacity-90 mb-7 font-medium"
                  style={{ animation: "fadeUp 0.5s ease 0.3s both" }}
                >
                  {banner.subtitle}
                </p>
                <Link
                  to={banner.link}
                  className="inline-flex items-center gap-2 font-black px-7 py-3 rounded-xl text-sm shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{
                    background: banner.accent,
                    color: "#1a1a1a",
                    animation: "fadeUp 0.5s ease 0.4s both",
                    boxShadow: `0 4px 20px rgba(0,0,0,0.25)`,
                  }}
                >
                  {banner.cta} <span style={{ animation: "pulse2 1.5s ease infinite" }}>→</span>
                </Link>
              </div>

              {/* Right — Image or Emoji */}
              <div className="hidden md:flex flex-shrink-0 items-center justify-center" style={{ width: 260, height: 220 }}>
                {banner.image ? (
                  <div
                    className="w-full h-full rounded-2xl overflow-hidden shadow-2xl"
                    style={{ animation: "zoomIn 0.5s cubic-bezier(.4,0,.2,1) 0.15s both", border: "3px solid rgba(255,255,255,0.25)" }}
                  >
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: banner.image.includes("women") ? "center 15%" : "center center",
                      }}
                    />
                  </div>
                ) : (
                  <div className="relative flex items-center justify-center w-full h-full">
                    {banner.particles.map((p, i) => (
                      <span
                        key={i}
                        className="absolute text-4xl select-none"
                        style={{
                          top: `${[10, 60, 20, 70, 40][i]}%`,
                          left: `${[10, 20, 60, 70, 40][i]}%`,
                          fontSize: i === 0 ? 80 : [36, 28, 32, 24][i - 1],
                          animation: `${i % 2 === 0 ? "floatUp" : "floatUp2"} ${2 + i * 0.4}s ease-in-out infinite`,
                          animationDelay: `${i * 0.3}s`,
                          opacity: i === 0 ? 1 : 0.7,
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Prev / Next Arrows */}
          <button
            onClick={() => { goTo("left"); startTimer(); }}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90"
            style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)" }}
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={() => { goTo("right"); startTimer(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90"
            style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)" }}
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {BANNERS.map((_, i) => (
              <button
                key={i}
                onClick={() => { goTo(i > activeBanner ? "right" : "left", i); startTimer(); }}
                className="transition-all duration-300 rounded-full"
                style={{
                  width: i === activeBanner ? 24 : 8,
                  height: 8,
                  background: i === activeBanner ? "#fff" : "rgba(255,255,255,0.4)",
                }}
              />
            ))}
          </div>

          {/* Progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: "rgba(255,255,255,0.15)" }}>
            <div
              key={activeBanner}
              className="h-full"
              style={{
                background: "rgba(255,255,255,0.7)",
                animation: "slideInRight 4.5s linear forwards",
                transformOrigin: "left",
              }}
            />
          </div>
        </div>
      </section>

      {/* Offer Strip */}
      <section className="max-w-7xl mx-auto px-4 mt-3">
        <div className="bg-white rounded-lg px-6 py-3 flex flex-wrap gap-6 items-center justify-center text-sm font-medium text-gray-700 shadow-sm">
          <span>🚚 <span className="text-blue-600">Free Delivery</span> above ₹499</span>
          <span>↩️ <span className="text-green-600">Easy Returns</span> within 7 days</span>
          <span>🔒 <span className="text-orange-600">Secure Payments</span> - UPI, Card, COD</span>
          <span>⭐ <span className="text-yellow-600">Top Rated</span> Products</span>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 mt-4">
        <div className="bg-white rounded-lg p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">Shop by Category</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={cat.link}
                className="flex flex-col items-center gap-2 p-3 rounded-lg hover:shadow-md transition-all group"
                style={{ background: cat.color, border: `2px solid transparent` }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = cat.border)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-xs font-medium text-gray-700 text-center leading-tight">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Two Banner Cards */}
      <section className="max-w-7xl mx-auto px-4 mt-4 grid md:grid-cols-2 gap-4">
        <Link to="/products?gender=mens" className="rounded-lg overflow-hidden relative group shadow-sm" style={{ minHeight: 200 }}>
          <img src="/men.jpg" alt="Men" className="w-full h-52 object-cover object-center group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 flex flex-col justify-end p-5" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)" }}>
            <span className="text-white font-bold text-xl">Men's Collection</span>
            <span className="text-blue-300 text-sm font-medium">Shop Now →</span>
          </div>
        </Link>
        <Link to="/products?gender=womens" className="rounded-lg overflow-hidden relative group shadow-sm" style={{ minHeight: 200 }}>
          <img src="/women.jpg" alt="Women" className="w-full h-52 object-cover object-center group-hover:scale-105 transition-transform duration-300" style={{ objectPosition: "center 20%" }} />
          <div className="absolute inset-0 flex flex-col justify-end p-5" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)" }}>
            <span className="text-white font-bold text-xl">Women's Collection</span>
            <span className="text-pink-300 text-sm font-medium">Shop Now →</span>
          </div>
        </Link>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 mt-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">🔥 Featured Products</h2>
              <p className="text-xs text-gray-500">Handpicked just for you</p>
            </div>
            <Link
              to="/products"
              className="text-sm font-bold px-5 py-2 rounded-sm text-white"
              style={{ background: "#2874f0" }}
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-64 animate-pulse" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No products found.</p>
          )}
        </div>
      </section>

      {/* Footer Banner */}
      <section className="max-w-7xl mx-auto px-4 mb-8">
        <div className="rounded-lg p-6 text-center text-white" style={{ background: "linear-gradient(135deg, #e91e8c 0%, #9c27b0 100%)" }}>
          <h3 className="text-2xl font-bold mb-2">New Arrivals Every Week! 🎉</h3>
          <p className="text-sm opacity-90 mb-4">Don't miss out on the latest trends in fashion</p>
          <Link to="/products" className="inline-block bg-white font-bold px-8 py-2.5 rounded-sm text-sm" style={{ color: "#e91e8c" }}>
            Explore Now
          </Link>
        </div>
      </section>
    </div>
  );
}
