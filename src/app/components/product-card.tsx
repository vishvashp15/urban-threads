import { ShoppingCart, Zap } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { Product, useCart } from "../context/cart-context";
import { formatRupees } from "../currency";
import { LoginModal } from "./login-modal";

interface ProductCardProps {
  product: Product;
}

// Global toast container — renders once at top level via portal-like approach
let toastTimeout: ReturnType<typeof setTimeout>;
const toastListeners: Array<(msg: string, img: string) => void> = [];
export function triggerCartToast(msg: string, img: string) {
  toastListeners.forEach((fn) => fn(msg, img));
}

export function CartToast() {
  const [toast, setToast] = useState<{ msg: string; img: string } | null>(null);
  const [visible, setVisible] = useState(false);

  useState(() => {
    const handler = (msg: string, img: string) => {
      setToast({ msg, img });
      setVisible(true);
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => setVisible(false), 2200);
    };
    toastListeners.push(handler);
    return () => {
      const idx = toastListeners.indexOf(handler);
      if (idx > -1) toastListeners.splice(idx, 1);
    };
  });

  if (!toast) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 28,
        left: "50%",
        transform: `translateX(-50%) translateY(${visible ? 0 : 80}px)`,
        opacity: visible ? 1 : 0,
        transition: "all 0.35s cubic-bezier(.4,0,.2,1)",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      <div className="flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-2xl">
        <img src={toast.img} alt="" className="w-10 h-10 rounded-lg object-cover border-2 border-green-400" />
        <div>
          <p className="text-xs font-bold text-green-400">✓ Added to Cart!</p>
          <p className="text-xs text-gray-300 max-w-[180px] truncate">{toast.msg}</p>
        </div>
        <ShoppingCart className="w-5 h-5 text-green-400 ml-1" />
      </div>
    </div>
  );
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [pendingAction, setPendingAction] = useState<"cart" | "buynow" | null>(null);

  const hasOffer = (product.offer_percent ?? 0) > 0;
  const offerLabel = product.offer_label || null;

  const doAddToCart = () => {
    const size = product.sizes?.[0] || "M";
    const color = product.colors?.[0] || "Default";
    addToCart(product, size, color);
    setAdded(true);
    triggerCartToast(product.name, product.image);
    setTimeout(() => setAdded(false), 1500);
  };

  const doBuyNow = () => {
    const size = product.sizes?.[0] || "M";
    const color = product.colors?.[0] || "Default";
    addToCart(product, size, color);
    navigate("/checkout");
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    if (!isAuthenticated) {
      setPendingAction("cart");
      setShowLogin(true);
      return;
    }
    doAddToCart();
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    if (!isAuthenticated) {
      setPendingAction("buynow");
      setShowLogin(true);
      return;
    }
    doBuyNow();
  };

  const handleLoginSuccess = () => {
    if (pendingAction === "cart") doAddToCart();
    else if (pendingAction === "buynow") doBuyNow();
    setPendingAction(null);
  };

  return (
    <>
      {showLogin && (
        <LoginModal
          onClose={() => { setShowLogin(false); setPendingAction(null); }}
          onSuccess={handleLoginSuccess}
        />
      )}

      <div
        className="bg-white rounded-xl overflow-hidden border border-gray-100 group relative flex flex-col"
        style={{
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
          transition: "box-shadow 0.3s ease, transform 0.3s ease",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-6px)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 16px 40px rgba(0,0,0,0.14)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.07)";
        }}
      >
        {/* Image */}
        <Link to={`/products/${product.id}`} className="block">
          <div className="relative overflow-hidden bg-gray-50" style={{ aspectRatio: "1/1" }}>
            <img
              src={product.image}
              alt={product.name}
              className={`w-full h-full object-cover transition-transform duration-500 ${product.stock <= 0 ? "opacity-50" : "group-hover:scale-110"}`}
            />
            {product.stock <= 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow">OUT OF STOCK</span>
              </div>
            )}
            {product.stock > 0 && hasOffer && (
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                <span className="text-white text-xs font-bold px-2 py-0.5 rounded-full shadow"
                  style={{ background: "linear-gradient(135deg,#e65100,#fb641b)" }}>
                  {product.offer_percent}% OFF
                </span>
                {offerLabel && (
                  <span className="text-white text-xs font-bold px-2 py-0.5 rounded-full shadow"
                    style={{ background: "linear-gradient(135deg,#7c3aed,#9c27b0)" }}>
                    🏷️ {offerLabel}
                  </span>
                )}
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-300" />
          </div>
        </Link>

        {/* Info */}
        <div className="p-3 flex flex-col flex-1">
          <Link to={`/products/${product.id}`}>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">{product.category} • {product.gender}</p>
            <p className="text-sm font-semibold text-gray-800 line-clamp-2 mb-1.5 hover:text-blue-600 transition-colors leading-snug">{product.name}</p>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-white text-xs px-1.5 py-0.5 rounded font-bold"
              style={{ background: "linear-gradient(135deg,#2e7d32,#43a047)" }}>
              4.2 ★
            </span>
            <span className="text-xs text-gray-400">(128)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base font-bold text-gray-900">{formatRupees(product.price)}</span>
            {hasOffer && (
              <>
                <span className="text-xs text-gray-400 line-through">
                  {formatRupees(Math.round(product.price / (1 - product.offer_percent! / 100)))}
                </span>
                <span className="text-xs font-bold text-green-600">{product.offer_percent}% off</span>
              </>
            )}
          </div>

          {/* Buttons */}
          {product.stock > 0 ? (
            <div className="flex gap-2 mt-auto">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-bold rounded-lg border-2 transition-all duration-200"
                style={added
                  ? { background: "#2e7d32", borderColor: "#2e7d32", color: "#fff", transform: "scale(0.97)" }
                  : { background: "#fff", borderColor: "#2874f0", color: "#2874f0" }
                }
              >
                {added ? <>✓ Added!</> : <><ShoppingCart className="w-3.5 h-3.5" /> Add</>}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-bold rounded-lg text-white transition-all duration-200 hover:opacity-90 active:scale-95"
                style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 2px 8px rgba(251,100,27,0.3)" }}
              >
                <Zap className="w-3.5 h-3.5" /> Buy Now
              </button>
            </div>
          ) : (
            <button disabled className="w-full py-2 text-xs font-bold rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed mt-auto">
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </>
  );
}
