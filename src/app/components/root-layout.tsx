import { useEffect, useState, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import { Header } from "./header";
import { Link } from "react-router";
import { CartToast } from "./product-card";

// Floating fashion items for page transition
const FASHION_ITEMS = ["👗", "👠", "👜", "💄", "👒", "🛍️", "💍", "🧣", "👛", "🌸"];

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [visible, setVisible] = useState(true);
  const [floaters, setFloaters] = useState<{ id: number; emoji: string; x: number; delay: number; size: number }[]>([]);
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    if (prevPath.current === location.pathname) return;
    prevPath.current = location.pathname;

    // Trigger floaters
    const items = Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      emoji: FASHION_ITEMS[Math.floor(Math.random() * FASHION_ITEMS.length)],
      x: Math.random() * 90 + 5,
      delay: Math.random() * 0.4,
      size: Math.random() * 20 + 20,
    }));
    setFloaters(items);
    setVisible(false);
    setTimeout(() => { setVisible(true); setFloaters([]); }, 600);
  }, [location.pathname]);

  return (
    <>
      {/* Floating fashion items on navigation */}
      {floaters.map(f => (
        <div
          key={f.id}
          className="fixed pointer-events-none z-[9998]"
          style={{
            left: `${f.x}%`,
            bottom: "-60px",
            fontSize: f.size,
            animation: `floatUp 0.8s ease ${f.delay}s forwards`,
          }}
        >
          {f.emoji}
        </div>
      ))}

      <div style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}>
        {children}
      </div>
    </>
  );
}

export function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#f1f3f6", position: "relative" }}>
      <Header />
      <main className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
      <CartToast />

      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0) rotate(0deg) scale(0.5); opacity: 0; }
          20%  { opacity: 1; transform: translateY(-30vh) rotate(15deg) scale(1); }
          100% { transform: translateY(-110vh) rotate(40deg) scale(0.8); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function Footer() {
  return (
    <footer style={{ background: "#172337" }} className="text-gray-300 mt-4">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-gray-700">
        <div>
          <div className="mb-3">
            <span className="text-white text-xl font-bold">Urban</span>
            <span className="text-yellow-400 text-xl font-bold"> Threads</span>
            <p className="text-xs text-gray-400 italic mt-0.5">Your Style, Your Story</p>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            India's favourite fashion destination for shoes & clothing. Quality products at unbeatable prices.
          </p>
          <div className="flex gap-3 mt-4">
            {["📘", "📸", "🐦", "▶️"].map((icon, i) => (
              <button key={i} className="w-8 h-8 rounded-full bg-gray-700 hover:bg-blue-600 flex items-center justify-center text-sm transition-colors">
                {icon}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-white font-bold text-sm mb-3 uppercase tracking-wide">Shop</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/products?category=shoes&gender=mens" className="hover:text-yellow-400 transition-colors">Men's Shoes</Link></li>
            <li><Link to="/products?category=shoes&gender=womens" className="hover:text-yellow-400 transition-colors">Women's Shoes</Link></li>
            <li><Link to="/products?category=clothes&gender=mens" className="hover:text-yellow-400 transition-colors">Men's Clothes</Link></li>
            <li><Link to="/products?category=clothes&gender=womens" className="hover:text-yellow-400 transition-colors">Women's Clothes</Link></li>
            <li><Link to="/products" className="hover:text-yellow-400 transition-colors">All Products</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold text-sm mb-3 uppercase tracking-wide">Help</h3>
          <ul className="space-y-2 text-xs">
            <li><Link to="/orders" className="hover:text-yellow-400 transition-colors">Track Order</Link></li>
            <li><Link to="/orders" className="hover:text-yellow-400 transition-colors">Returns &amp; Refunds</Link></li>
            <li><Link to="/products" className="hover:text-yellow-400 transition-colors">Size Guide</Link></li>
            <li><Link to="/contact" className="hover:text-yellow-400 transition-colors">Contact Us</Link></li>
            <li><Link to="/orders" className="hover:text-yellow-400 transition-colors">My Orders</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold text-sm mb-3 uppercase tracking-wide">We Accept</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {["💳 Card", "📱 UPI", "🏦 NetBanking", "💵 COD"].map((p) => (
              <span key={p} className="bg-gray-700 text-xs px-2 py-1 rounded text-gray-300">{p}</span>
            ))}
          </div>
          <h3 className="text-white font-bold text-sm mb-2 uppercase tracking-wide">Safe Shopping</h3>
          <div className="space-y-1 text-xs">
            <p>🔒 100% Secure Payments</p>
            <p>✅ Genuine Products</p>
            <p>🚚 Free Delivery above ₹499</p>
            <p>↩️ Easy 7-Day Returns</p>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <p>© 2025 <span className="text-white font-semibold">Urban Threads</span>. All rights reserved.</p>
        <div className="flex gap-4">
          <span className="hover:text-gray-300 cursor-pointer transition-colors">Privacy Policy</span>
          <span className="hover:text-gray-300 cursor-pointer transition-colors">Terms of Use</span>
          <span className="hover:text-gray-300 cursor-pointer transition-colors">Sitemap</span>
        </div>
        <p>Made with ❤️ in India 🇮🇳</p>
      </div>
    </footer>
  );
}
