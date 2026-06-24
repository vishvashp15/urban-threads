import { useState } from "react";
import { useNavigate } from "react-router";
import { useCart } from "../context/cart-context";
import { formatRupees } from "../currency";
import { useAuth } from "../context/auth-context";
import { Lock } from "lucide-react";

const PAYMENT_METHODS = [
  { id: "upi",        label: "UPI",                icon: "📱", desc: "Google Pay, PhonePe, Paytm" },
  { id: "card",       label: "Credit / Debit Card", icon: "💳", desc: "Visa, Mastercard, RuPay" },
  { id: "netbanking", label: "Net Banking",         icon: "🏦", desc: "All major banks" },
  { id: "cod",        label: "Cash on Delivery",    icon: "💵", desc: "Pay when you receive" },
] as const;

const inputCls = "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all";

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getTotalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card"|"cod"|"upi"|"netbanking">("upi");

  const [formData, setFormData] = useState({
    firstName:  isAuthenticated ? (user?.first_name  || "") : "",
    lastName:   isAuthenticated ? (user?.last_name   || "") : "",
    email:      isAuthenticated ? (user?.email       || "") : "",
    phone:      isAuthenticated ? (user?.phone       || "") : "",
    address:    isAuthenticated ? (user?.address     || "") : "",
    city:       isAuthenticated ? (user?.city        || "") : "",
    state:      isAuthenticated ? (user?.state       || "") : "",
    zipCode:    isAuthenticated ? (user?.postal_code || "") : "",
    country:    "India",
    cardNumber: "", expiryDate: "", cvv: "", upiId: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      if (paymentMethod === "card" && (!formData.cardNumber || !formData.expiryDate || !formData.cvv))
        throw new Error("Please fill in all card details");
      if (paymentMethod === "upi" && !formData.upiId)
        throw new Error("Please enter your UPI ID");

      const orderData = {
        customer_name:         `${formData.firstName} ${formData.lastName}`,
        customer_email:        formData.email,
        customer_phone:        formData.phone,
        shipping_address:      formData.address,
        shipping_city:         formData.city,
        shipping_state:        formData.state,
        shipping_postal_code:  formData.zipCode,
        shipping_country:      formData.country || "India",
        payment_method:        paymentMethod,
        items: items.map(item => ({
          product_id: item.product.id,
          quantity:   item.quantity,
          size:       item.size  || "M",
          color:      item.color || "Default",
        })),
      };

      const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to place order");
      }
      const result = await response.json();
      clearCart();
      navigate("/", { state: { orderSuccess: true, orderId: result.data.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally { setLoading(false); }
  };

  // Block admin from placing orders
  if (isAuthenticated && user?.email === "admin@gmail.com") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f1f3f6" }}>
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🚫</div>
          <h1 className="text-xl font-black text-gray-800 mb-2">Admin cannot place orders</h1>
          <p className="text-sm text-gray-400 mb-6">Please use a regular user account to shop.</p>
          <button onClick={() => navigate("/")} className="text-white font-black px-8 py-3 rounded-xl text-sm hover:opacity-90 transition-all" style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>Go Home</button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f1f3f6" }}>
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">🛒</div>
          <h1 className="text-xl font-black text-gray-800 mb-4">Your cart is empty</h1>
          <button onClick={() => navigate("/products")}
            className="text-white font-black px-8 py-3 rounded-xl text-sm hover:opacity-90 active:scale-95 transition-all"
            style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>
            Shop Now →
          </button>
        </div>
      </div>
    );
  }

  const savings = items.reduce((acc, item) => acc + (Math.round(item.product.price * 1.3) - item.product.price) * item.quantity, 0);
  const total   = getTotalPrice() * 1.08;

  const SectionHeader = ({ num, title }: { num: string; title: string }) => (
    <div className="px-5 py-3 border-b flex items-center gap-3"
      style={{ background: "linear-gradient(135deg,#f8fafc,#f0f7ff)" }}>
      <span className="w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center flex-shrink-0"
        style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>{num}</span>
      <h2 className="text-sm font-black text-gray-700 uppercase tracking-wide">{title}</h2>
    </div>
  );

  return (
    <div className="min-h-screen py-4" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div className="max-w-5xl mx-auto px-4" style={{ animation: "fadeInUp 0.4s ease" }}>
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-blue-600" />
          <h1 className="text-base font-black text-gray-800">Secure Checkout</h1>
          <span className="text-xs text-gray-400 font-medium">🔒 SSL Encrypted</span>
        </div>

        {!isAuthenticated && (
          <div className="rounded-xl p-3 mb-4 flex items-center gap-2"
            style={{ background: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "1px solid #bfdbfe" }}>
            <span className="text-blue-600 text-sm">ℹ️</span>
            <p className="text-sm text-blue-700 font-medium">
              <span className="font-black">Guest Checkout</span> — No login required!
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <SectionHeader num="1" title="Delivery Address" />
              <div className="p-5 grid md:grid-cols-2 gap-4">
                {[
                  { name: "firstName", label: "First Name",    type: "text" },
                  { name: "lastName",  label: "Last Name",     type: "text" },
                  { name: "email",     label: "Email Address", type: "email" },
                  { name: "phone",     label: "Mobile Number", type: "tel" },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{f.label} *</label>
                    <input type={f.type} name={f.name} required
                      value={(formData as any)[f.name]} onChange={handleChange} className={inputCls} />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Street Address *</label>
                  <input type="text" name="address" required value={formData.address} onChange={handleChange}
                    placeholder="House No, Building, Street, Area" className={inputCls} />
                </div>
                {[
                  { name: "city",    label: "City" },
                  { name: "state",   label: "State" },
                  { name: "zipCode", label: "PIN Code" },
                  { name: "country", label: "Country" },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{f.label} *</label>
                    <input type="text" name={f.name} required={f.name !== "country"}
                      value={(formData as any)[f.name]} onChange={handleChange} className={inputCls} />
                  </div>
                ))}
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <SectionHeader num="2" title="Payment Method" />
              <div className="p-5">
                <div className="space-y-2 mb-4">
                  {PAYMENT_METHODS.map(pm => (
                    <label key={pm.id}
                      className="flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-[1.01]"
                      style={paymentMethod === pm.id
                        ? { borderColor: "#2874f0", background: "linear-gradient(135deg,#f0f7ff,#e8f4ff)" }
                        : { borderColor: "#f0f0f0" }}>
                      <input type="radio" name="paymentMethod" value={pm.id}
                        checked={paymentMethod === pm.id}
                        onChange={() => setPaymentMethod(pm.id)}
                        className="accent-blue-600" />
                      <span className="text-xl">{pm.icon}</span>
                      <div>
                        <p className="text-sm font-black text-gray-800">{pm.label}</p>
                        <p className="text-xs text-gray-400">{pm.desc}</p>
                      </div>
                      {paymentMethod === pm.id && <span className="ml-auto text-blue-600 font-black">✓</span>}
                    </label>
                  ))}
                </div>

                {paymentMethod === "upi" && (
                  <div style={{ animation: "fadeInUp 0.2s ease" }}>
                    <label className="block text-xs font-bold text-gray-500 mb-1">UPI ID *</label>
                    <input type="text" name="upiId" required placeholder="yourname@upi"
                      value={formData.upiId} onChange={handleChange} className={inputCls} />
                  </div>
                )}
                {paymentMethod === "card" && (
                  <div className="space-y-3" style={{ animation: "fadeInUp 0.2s ease" }}>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Card Number *</label>
                      <input type="text" name="cardNumber" required placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber} onChange={handleChange} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Expiry *</label>
                        <input type="text" name="expiryDate" required placeholder="MM/YY"
                          value={formData.expiryDate} onChange={handleChange} className={inputCls} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">CVV *</label>
                        <input type="password" name="cvv" required placeholder="•••"
                          value={formData.cvv} onChange={handleChange} className={inputCls} />
                      </div>
                    </div>
                  </div>
                )}
                {paymentMethod === "netbanking" && (
                  <p className="text-sm text-blue-700 rounded-xl p-3" style={{ background: "#eff6ff", border: "1px solid #bfdbfe" }}>
                    🏦 You will be redirected to your bank's secure payment page after placing the order.
                  </p>
                )}
                {paymentMethod === "cod" && (
                  <p className="text-sm text-yellow-700 rounded-xl p-3" style={{ background: "#fefce8", border: "1px solid #fde68a" }}>
                    💵 Pay in cash when your order is delivered. Extra ₹40 COD charge may apply.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden sticky top-24">
              <div className="px-5 py-3 border-b" style={{ background: "linear-gradient(135deg,#f8fafc,#f0f7ff)" }}>
                <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest">Order Summary</h2>
              </div>
              <div className="p-4 space-y-2 max-h-48 overflow-y-auto border-b">
                {items.map(item => (
                  <div key={`${item.product.id}-${item.size}`} className="flex gap-3 items-center">
                    <img src={item.product.image} alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-lg border border-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-800 line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.quantity} | Size: {item.size}</p>
                      <p className="text-xs font-black text-blue-600">{formatRupees(item.product.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-5 space-y-2 text-sm border-b">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span><span>{formatRupees(getTotalPrice())}</span>
                </div>
                <div className="flex justify-between text-green-600 font-semibold">
                  <span>Discount</span><span>− {formatRupees(savings)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span><span className="text-green-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Tax (8%)</span><span>{formatRupees(getTotalPrice() * 0.08)}</span>
                </div>
                <div className="flex justify-between font-black text-base text-gray-900 pt-2 border-t">
                  <span>Total</span>
                  <span style={{ color: "#2874f0" }}>{formatRupees(total)}</span>
                </div>
                <p className="text-green-600 text-xs font-bold text-center">🎉 You save {formatRupees(savings)}!</p>
              </div>

              {error && (
                <div className="mx-4 mt-3 bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-xl text-xs">
                  ❌ {error}
                </div>
              )}

              <div className="p-5">
                <button type="submit" disabled={loading}
                  className="w-full text-white font-black py-3.5 rounded-xl text-sm disabled:opacity-60 transition-all hover:opacity-90 active:scale-95"
                  style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.35)" }}>
                  {loading ? "Placing Order..." : "PLACE ORDER →"}
                </button>
                <p className="text-xs text-gray-400 mt-3 text-center">🔒 Safe and Secure Payments</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
