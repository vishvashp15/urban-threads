import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { formatRupees } from "../currency";

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  size: string;
  color: string;
  price: number;
  total: number;
  product: { name: string; image: string };
}

interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country: string;
  total_amount: number;
  status: string;
  payment_method?: string;
  items: OrderItem[];
  created_at: string;
}

interface ReturnInfo {
  id: number;
  order_id: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  user_read: boolean;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  pending:   { label: "Pending",   color: "#b45309", bg: "#fef3c7", icon: "🕐" },
  confirmed: { label: "Confirmed", color: "#1d4ed8", bg: "#dbeafe", icon: "✅" },
  shipped:   { label: "Shipped",   color: "#7c3aed", bg: "#ede9fe", icon: "🚚" },
  delivered: { label: "Delivered", color: "#15803d", bg: "#dcfce7", icon: "📦" },
  cancelled: { label: "Cancelled", color: "#dc2626", bg: "#fee2e2", icon: "❌" },
};

const RETURN_STATUS_CONFIG = {
  pending:  { label: "Return Requested",  color: "#b45309", bg: "#fef3c7", icon: "🕐", desc: "Your return request is under review. We'll update you within 1-2 business days." },
  approved: { label: "Return Approved",   color: "#15803d", bg: "#dcfce7", icon: "✅", desc: "Your return has been approved! Refund will be credited within 3-5 business days to your original payment method." },
  rejected: { label: "Return Rejected",   color: "#dc2626", bg: "#fee2e2", icon: "❌", desc: "Unfortunately your return request was rejected. Please contact support for more details." },
};

const REASON_LABELS: Record<string, string> = {
  wrong_item:    "Wrong item received",
  damaged:       "Damaged / Defective product",
  size_issue:    "Size doesn't fit",
  not_described: "Not as described",
  changed_mind:  "Changed my mind",
};

function getEstimatedDelivery(createdAt: string, status: string): string {
  if (status === "cancelled") return "—";
  if (status === "delivered") return "Delivered";
  const created = new Date(createdAt);
  const days = ({ pending: 7, confirmed: 6, shipped: 3 } as Record<string, number>)[status] ?? 7;
  const d = new Date(created);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const PAYMENT_LABEL: Record<string, string> = {
  upi: "📱 UPI", card: "💳 Credit / Debit Card",
  netbanking: "🏦 Net Banking", cod: "💵 Cash on Delivery",
};

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function OrdersPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [returns, setReturns] = useState<Record<number, ReturnInfo>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);
  const [refundOpenId, setRefundOpenId] = useState<number | null>(null);
  const [selectedReason, setSelectedReason] = useState<Record<number, string>>({});
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const showMessage = (text: string, type: "success" | "error" | "info" = "info") => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 6000);
  };

  const cancelOrder = async (orderId: number) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancellingOrderId(orderId);
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}/cancel`, {
        method: "POST", headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || "Cancel failed"); }
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: "cancelled" } : o));
      showMessage("Order cancelled successfully.", "success");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Failed to cancel order", "error");
    } finally { setCancellingOrderId(null); }
  };

  const submitRefund = async (orderId: number) => {
    const reason = selectedReason[orderId];
    if (!reason) { showMessage("Please select a reason for return.", "error"); return; }
    setSubmittingRefund(true);
    try {
      const res = await fetch(`${API_BASE}/api/returns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId, reason, customer_email: user?.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit return request");
      setReturns(prev => ({ ...prev, [orderId]: data.data }));
      setRefundOpenId(null);
      showMessage("✅ Return & Refund request submitted! We'll review it within 1-2 business days.", "success");
    } catch (err) {
      showMessage(err instanceof Error ? err.message : "Failed to submit return request", "error");
    } finally { setSubmittingRefund(false); }
  };

  const markReturnRead = async (returnId: number, orderId: number) => {
    await fetch(`${API_BASE}/api/returns/${returnId}/read`, { method: "PUT" });
    setReturns(prev => ({
      ...prev,
      [orderId]: { ...prev[orderId], user_read: true },
    }));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { navigate("/login"); return; }

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const emailQ = user?.email ? `?email=${encodeURIComponent(user.email)}` : "";
        const [ordersRes, returnsRes] = await Promise.all([
          fetch(`${API_BASE}/api/orders${emailQ}`),
          fetch(`${API_BASE}/api/returns?email=${encodeURIComponent(user?.email || "")}`),
        ]);
        if (!ordersRes.ok) { const d = await ordersRes.json(); throw new Error(d.error || "Failed to fetch orders"); }
        const ordersData = await ordersRes.json();
        setOrders((ordersData.data || []).sort(
          (a: Order, b: Order) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
        if (returnsRes.ok) {
          const returnsData = await returnsRes.json();
          const map: Record<number, ReturnInfo> = {};
          (returnsData.data || []).forEach((r: ReturnInfo) => { map[r.order_id] = r; });
          setReturns(map);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch orders");
      } finally { setLoading(false); }
    };
    load();
  }, [isAuthenticated, user, navigate, authLoading]);

  if (authLoading) return <p className="max-w-7xl mx-auto px-4 py-12">Loading...</p>;
  if (!isAuthenticated) return null;

  // Count unread return status updates
  const unreadReturns = Object.values(returns).filter(r => !r.user_read && r.status !== "pending").length;

  return (
    <div className="min-h-screen py-6" style={{ background: "#f1f3f6" }}>
      <style>{`
        @keyframes fadeInUp { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:translateY(0) } }
        @keyframes slideIn  { from { opacity:0; transform:translateY(-10px) } to { opacity:1; transform:translateY(0) } }
        @keyframes bellRing { 0%,100%{transform:rotate(0)} 20%{transform:rotate(-15deg)} 40%{transform:rotate(15deg)} 60%{transform:rotate(-10deg)} 80%{transform:rotate(10deg)} }
      `}</style>
      <div className="max-w-4xl mx-auto px-4">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-800">My Orders</h1>
            <p className="text-xs text-gray-400 mt-0.5">{orders.length} order{orders.length !== 1 ? "s" : ""} found</p>
          </div>
          {/* Return notification bell */}
          {unreadReturns > 0 && (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-4 py-2.5"
              style={{ animation: "slideIn 0.3s ease" }}>
              <span style={{ animation: "bellRing 1s ease 0.5s" }} className="text-xl">🔔</span>
              <div>
                <p className="text-xs font-black text-orange-700">Return Update!</p>
                <p className="text-xs text-orange-600">{unreadReturns} return request{unreadReturns > 1 ? "s" : ""} updated</p>
              </div>
            </div>
          )}
        </div>

        {/* Action message */}
        {actionMessage && (
          <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2 ${
            actionMessage.type === "success" ? "bg-green-50 border border-green-200 text-green-700" :
            actionMessage.type === "error"   ? "bg-red-50 border border-red-200 text-red-600" :
                                               "bg-blue-50 border border-blue-200 text-blue-700"
          }`} style={{ animation: "slideIn 0.3s ease" }}>
            {actionMessage.text}
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            {[1, 2].map(i => <div key={i} className="bg-white rounded-2xl h-48 animate-pulse" />)}
          </div>
        )}
        {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">❌ {error}</div>}
        {!loading && orders.length === 0 && (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-gray-700 font-black text-lg">No orders yet</p>
            <p className="text-gray-400 text-sm mt-1">Place your first order to see it here</p>
          </div>
        )}

        <div className="space-y-5">
          {orders.map((order, idx) => {
            const statusCfg = STATUS_CONFIG[order.status] || { label: order.status, color: "#374151", bg: "#f3f4f6", icon: "📋" };
            const canCancel = ["pending", "confirmed"].includes(order.status);
            const canReturn = order.status === "delivered";
            const returnInfo = returns[order.id];
            const returnCfg = returnInfo ? RETURN_STATUS_CONFIG[returnInfo.status] : null;
            const isRefundOpen = refundOpenId === order.id;

            return (
              <div key={order.id} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden"
                style={{ animation: `fadeInUp 0.4s ease ${idx * 0.06}s both` }}>

                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b gap-3"
                  style={{ background: "linear-gradient(135deg,#f8fafc,#f0f7ff)" }}>
                  <div>
                    <p className="text-sm font-black text-gray-800">Order #{order.id}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Placed on {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ color: statusCfg.color, background: statusCfg.bg }}>
                      {statusCfg.icon} {statusCfg.label}
                    </span>
                    {canCancel && (
                      <button onClick={() => cancelOrder(order.id)} disabled={cancellingOrderId === order.id}
                        className="text-xs px-3 py-1 rounded-full border border-red-400 text-red-600 hover:bg-red-50 transition font-medium disabled:opacity-50">
                        {cancellingOrderId === order.id ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                    {/* Return button — only if no return submitted yet */}
                    {canReturn && !returnInfo && (
                      <button onClick={() => setRefundOpenId(isRefundOpen ? null : order.id)}
                        className="text-xs px-3 py-1 rounded-full border border-orange-400 text-orange-600 hover:bg-orange-50 transition font-medium">
                        ↩️ Return & Refund
                      </button>
                    )}
                  </div>
                </div>

                {/* Return Status Banner — shown when return exists */}
                {returnInfo && returnCfg && (
                  <div className="mx-5 mt-4 rounded-xl border-2 overflow-hidden"
                    style={{ borderColor: returnCfg.color + "40", background: returnCfg.bg }}>
                    <div className="flex items-start justify-between px-4 py-3 gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-2xl mt-0.5">{returnCfg.icon}</span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-black" style={{ color: returnCfg.color }}>{returnCfg.label}</p>
                            {!returnInfo.user_read && returnInfo.status !== "pending" && (
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-500 text-white animate-pulse">
                                NEW UPDATE
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-1 text-gray-600">{returnCfg.desc}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Reason: <span className="font-medium text-gray-600">{REASON_LABELS[returnInfo.reason] || returnInfo.reason}</span>
                            {" · "}Submitted: {new Date(returnInfo.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      {/* Mark as read button for unread updates */}
                      {!returnInfo.user_read && returnInfo.status !== "pending" && (
                        <button onClick={() => markReturnRead(returnInfo.id, order.id)}
                          className="text-xs px-3 py-1.5 rounded-lg border font-medium whitespace-nowrap transition-colors hover:opacity-80"
                          style={{ borderColor: returnCfg.color + "60", color: returnCfg.color, background: "white" }}>
                          ✓ Mark Read
                        </button>
                      )}
                    </div>
                    {/* Refund timeline for approved */}
                    {returnInfo.status === "approved" && (
                      <div className="px-4 pb-3">
                        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-green-200">
                          <span className="text-green-600 text-sm">💳</span>
                          <p className="text-xs text-green-700 font-semibold">
                            Refund of {formatRupees(returnInfo.order?.total_amount || 0)} will be credited within 3-5 business days
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Order Info Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-5 py-4 border-b text-sm">
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">Total Amount</p>
                    <p className="font-bold text-gray-900">{formatRupees(order.total_amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">Payment</p>
                    <p className="text-gray-700">{PAYMENT_LABEL[order.payment_method || ""] || order.payment_method || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">
                      {order.status === "delivered" ? "Delivered On" : order.status === "cancelled" ? "Delivery" : "Est. Delivery"}
                    </p>
                    <p className={`font-medium ${order.status === "cancelled" ? "text-gray-400" : "text-green-700"}`}>
                      {getEstimatedDelivery(order.created_at, order.status)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">Ship To</p>
                    <p className="text-gray-700 text-xs leading-snug">{order.shipping_city}, {order.shipping_state}</p>
                  </div>
                </div>

                {/* Delivery Progress */}
                {order.status !== "cancelled" && (
                  <div className="px-5 py-4 border-b">
                    {(() => {
                      const steps = ["pending", "confirmed", "shipped", "delivered"];
                      const currentIdx = steps.indexOf(order.status);
                      return (
                        <>
                          <div className="flex items-start justify-between mb-3">
                            {steps.map((step, i) => {
                              const isDone = i < currentIdx, isCurrent = i === currentIdx;
                              return (
                                <div key={step} className="flex flex-col items-center flex-1">
                                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-1"
                                    style={{
                                      background: isDone || isCurrent ? "#2874f0" : "#e5e7eb",
                                      color: isDone || isCurrent ? "#fff" : "#9ca3af",
                                      border: isCurrent ? "2px solid #1a5dc8" : "none",
                                    }}>
                                    {isDone ? "✓" : i + 1}
                                  </div>
                                  <p className={`text-xs font-medium text-center ${isDone || isCurrent ? "text-blue-600" : "text-gray-400"}`}>
                                    {STATUS_CONFIG[step].label}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                          <div className="relative h-1.5 bg-gray-200 rounded-full">
                            <div className="h-1.5 rounded-full transition-all duration-500"
                              style={{ background: "#2874f0", width: `${(currentIdx / (steps.length - 1)) * 100}%` }} />
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Items */}
                <div className="px-5 py-4 space-y-3">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center gap-3">
                      <img src={item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg border border-gray-100" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{item.product.name}</p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity} × {formatRupees(item.price)} = <span className="font-semibold text-gray-700">{formatRupees(item.total)}</span>
                        </p>
                        <p className="text-xs text-gray-400">Size: {item.size}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Return & Refund Form */}
                {canReturn && !returnInfo && isRefundOpen && (
                  <div className="mx-5 mb-4 p-4 rounded-xl border-2 border-orange-200 bg-orange-50"
                    style={{ animation: "slideIn 0.25s ease" }}>
                    <p className="text-sm font-black text-orange-700 mb-1">↩️ Return & Refund Request</p>
                    <p className="text-xs text-gray-500 mb-3">Select a reason to proceed. Refund will be processed within 3-5 business days.</p>
                    <div className="space-y-2 mb-3">
                      {Object.entries(REASON_LABELS).map(([value, label]) => (
                        <label key={value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer hover:text-orange-700 transition-colors">
                          <input type="radio" name={`reason_${order.id}`} value={value}
                            checked={selectedReason[order.id] === value}
                            onChange={() => setSelectedReason(prev => ({ ...prev, [order.id]: value }))}
                            className="accent-orange-500" />
                          {label}
                        </label>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => submitRefund(order.id)}
                        disabled={submittingRefund || !selectedReason[order.id]}
                        className="flex-1 py-2 text-white font-black rounded-lg text-xs transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ background: "linear-gradient(135deg,#fb641b,#e65100)" }}>
                        {submittingRefund ? "Submitting..." : "Submit Return Request"}
                      </button>
                      <button onClick={() => setRefundOpenId(null)}
                        className="px-4 py-2 border border-gray-300 text-gray-500 rounded-lg text-xs hover:bg-gray-50">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
