import { Minus, Plus, Trash2, ChevronRight, Shield, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../context/cart-context";
import { formatRupees } from "../currency";
import { useAuth } from "../context/auth-context";

const PAYMENT_METHODS = [
  { id: "upi",        icon: "📱", label: "UPI",                desc: "Google Pay, PhonePe, Paytm", popular: true },
  { id: "card",       icon: "💳", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay" },
  { id: "netbanking", icon: "🏦", label: "Net Banking",         desc: "All major banks supported" },
  { id: "cod",        icon: "💵", label: "Cash on Delivery",    desc: "Pay when you receive" },
] as const;

export function CartPage() {
  const { items, removeFromCart, updateQuantity, getTotalPrice } = useCart();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [selectedPayment, setSelectedPayment] = useState<string>("upi");
  const [step, setStep] = useState<"cart" | "payment">("cart");

  // Block admin
  if (isAuthenticated && user?.email === "admin@gmail.com") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f1f3f6" }}>
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🚫</div>
          <h1 className="text-xl font-black text-gray-800 mb-2">Admin cannot shop</h1>
          <p className="text-sm text-gray-400 mb-6">Use a regular user account to place orders.</p>
          <button onClick={() => navigate("/admin")} className="text-white font-black px-8 py-3 rounded-xl text-sm hover:opacity-90 transition-all" style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "#f1f3f6" }}>
        <style>{`@keyframes floatCart{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm max-w-md w-full mx-4">
          <div className="text-7xl mb-4" style={{ animation: "floatCart 2s ease infinite" }}>🛒</div>
          <h1 className="text-xl font-black text-gray-800 mb-2">Your cart is empty!</h1>
          <p className="text-gray-400 text-sm mb-6">Looks like you haven't added anything yet.</p>
          <Link to="/products"
            className="inline-block text-white font-black px-8 py-3 rounded-xl text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)", boxShadow: "0 4px 16px rgba(40,116,240,0.3)" }}>
            Start Shopping →
          </Link>
        </div>
      </div>
    );
  }

  // Real savings — only from products that have actual offer_percent
  const savings = items.reduce((acc, item) => {
    const offer = item.product.offer_percent ?? 0;
    if (offer > 0) {
      const originalPrice = Math.round(item.product.price / (1 - offer / 100));
      return acc + (originalPrice - item.product.price) * item.quantity;
    }
    return acc;
  }, 0);

  const subtotal = getTotalPrice();
  const tax      = subtotal * 0.08;
  const total    = subtotal + tax;

  return (
    <div className="min-h-screen py-4" style={{ background: "#f1f3f6" }}>
      <style>{`
        @keyframes fadeInUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideInRight{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
      `}</style>
      <div className="max-w-5xl mx-auto px-4">

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-4 bg-white rounded-xl px-5 py-3 shadow-sm w-fit">
          {["cart", "payment"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all"
                  style={step === s || (s === "cart")
                    ? { background: "linear-gradient(135deg,#2874f0,#1565c0)", color: "#fff" }
                    : { background: "#e5e7eb", color: "#9ca3af" }}>
                  {i + 1}
                </div>
                <span className="text-xs font-bold" style={{ color: step === s ? "#2874f0" : "#9ca3af" }}>
                  {s === "cart" ? "My Cart" : "Payment"}
                </span>
              </div>
              {i < 1 && <ChevronRight className="w-4 h-4 text-gray-300" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          {/* Left */}
          <div className="lg:col-span-2">
            {step === "cart" ? (
              <div className="space-y-3" style={{ animation: "fadeInUp 0.3s ease" }}>
                <div className="bg-white rounded-xl shadow-sm px-5 py-3 flex items-center justify-between"
                  style={{ borderLeft: "4px solid #2874f0" }}>
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                    <h1 className="text-base font-black text-gray-800">My Cart</h1>
                  </div>
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                    {items.length} item{items.length > 1 ? "s" : ""}
                  </span>
                </div>

                {items.map((item, idx) => {
                  const offer = item.product.offer_percent ?? 0;
                  const hasOffer = offer > 0;
                  const originalPrice = hasOffer ? Math.round(item.product.price / (1 - offer / 100)) : null;

                  return (
                    <div key={`${item.product.id}-${item.size}-${item.color}`}
                      className="bg-white rounded-xl p-4 flex gap-4 shadow-sm hover:shadow-md transition-shadow"
                      style={{ animation: `fadeInUp 0.3s ease ${idx * 0.06}s both` }}>
                      <Link to={`/products/${item.product.id}`}>
                        <img src={item.product.image} alt={item.product.name}
                          className="w-24 h-24 object-cover rounded-xl border border-gray-100 hover:scale-105 transition-transform" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link to={`/products/${item.product.id}`}>
                          <h3 className="font-bold text-gray-800 text-sm hover:text-blue-600 line-clamp-2 transition-colors">{item.product.name}</h3>
                        </Link>
                        <p className="text-xs text-gray-400 mt-0.5">Size: <b className="text-gray-600">{item.size}</b></p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-black text-gray-900">{formatRupees(item.product.price)}</span>
                          {hasOffer && originalPrice && (
                            <>
                              <span className="text-xs text-gray-400 line-through">{formatRupees(originalPrice)}</span>
                              <span className="text-xs font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded">{offer}% off</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center rounded-lg overflow-hidden border border-gray-200">
                            <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                              className="px-3 py-1.5 hover:bg-blue-50 text-gray-600 hover:text-blue-600 transition-colors active:scale-90">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-4 py-1.5 text-sm font-black border-x border-gray-200 min-w-[2.5rem] text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                              className="px-3 py-1.5 hover:bg-blue-50 text-gray-600 hover:text-blue-600 transition-colors active:scale-90">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                            className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors hover:bg-red-50 px-2 py-1 rounded-lg">
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ animation: "slideInRight 0.3s ease" }}>
                <div className="px-5 py-4 flex items-center gap-2"
                  style={{ background: "linear-gradient(135deg,#1a3a6e,#2874f0)" }}>
                  <Shield className="w-4 h-4 text-white" />
                  <h2 className="text-sm font-black text-white">Select Payment Method</h2>
                  <span className="ml-auto text-blue-200 text-xs font-medium">🔒 100% Secure</span>
                </div>
                <div className="p-4 space-y-3">
                  {PAYMENT_METHODS.map(pm => (
                    <label key={pm.id}
                      className="flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.01]"
                      style={selectedPayment === pm.id
                        ? { borderColor: "#2874f0", background: "linear-gradient(135deg,#f0f7ff,#e8f4ff)" }
                        : { borderColor: "#f0f0f0", background: "#fafafa" }}>
                      <input type="radio" name="payment" value={pm.id}
                        checked={selectedPayment === pm.id}
                        onChange={() => setSelectedPayment(pm.id)}
                        className="accent-blue-600 w-4 h-4" />
                      <span className="text-2xl">{pm.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-black text-gray-800">{pm.label}</p>
                          {pm.popular && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Popular</span>}
                        </div>
                        <p className="text-xs text-gray-400">{pm.desc}</p>
                      </div>
                      {selectedPayment === pm.id && <span className="text-blue-600 font-black">✓</span>}
                    </label>
                  ))}
                </div>
                <div className="px-4 pb-5 space-y-2">
                  <button onClick={() => navigate("/checkout", { state: { paymentMethod: selectedPayment } })}
                    className="w-full py-3.5 text-white font-black rounded-xl text-sm transition-all hover:opacity-90 active:scale-95"
                    style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.4)" }}>
                    PROCEED TO CHECKOUT →
                  </button>
                  <button onClick={() => setStep("cart")}
                    className="w-full py-2 text-gray-400 text-sm hover:text-gray-600 transition-colors">
                    ← Back to Cart
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Price Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden sticky top-24">
              <div className="px-5 py-3 border-b" style={{ background: "linear-gradient(135deg,#f8fafc,#f0f7ff)" }}>
                <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest">Price Details</h2>
              </div>
              <div className="p-5 space-y-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Price ({items.length} items)</span>
                  <span>{formatRupees(subtotal)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span>Discount</span>
                    <span>− {formatRupees(savings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span>
                  <span className="text-green-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Tax (8%)</span>
                  <span>{formatRupees(tax)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-black text-base text-gray-900">
                  <span>Total Amount</span>
                  <span style={{ color: "#2874f0" }}>{formatRupees(total)}</span>
                </div>
                {savings > 0 && (
                  <div className="rounded-xl px-3 py-2 text-green-700 text-xs font-bold text-center"
                    style={{ background: "linear-gradient(135deg,#f0fdf4,#dcfce7)" }}>
                    🎉 You save {formatRupees(savings)} on this order!
                  </div>
                )}
              </div>
              <div className="px-5 pb-5 space-y-2">
                {step === "cart" ? (
                  <button onClick={() => setStep("payment")}
                    className="w-full py-3.5 text-white font-black rounded-xl text-sm transition-all hover:opacity-90 active:scale-95"
                    style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.35)" }}>
                    CONTINUE →
                  </button>
                ) : (
                  <button onClick={() => navigate("/checkout", { state: { paymentMethod: selectedPayment } })}
                    className="w-full py-3.5 text-white font-black rounded-xl text-sm transition-all hover:opacity-90 active:scale-95"
                    style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.35)" }}>
                    PLACE ORDER →
                  </button>
                )}
                <Link to="/products" className="block w-full text-center text-gray-400 text-xs hover:text-blue-600 transition-colors py-1">
                  + Add more items
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
