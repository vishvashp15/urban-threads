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
  product: {
    name: string;
    image: string;
  };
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

export function OrdersPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      setError("");

      try {
        const emailQuery = user?.email ? `?email=${encodeURIComponent(user.email)}` : "";
        const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
        const response = await fetch(`${API_BASE}/api/orders${emailQuery}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to fetch orders");
        }

        const result = await response.json();
        setOrders(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated, user, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      {loading && <p>Loading your order history...</p>}
      {error && (
        <p className="text-red-500 mb-4">Error: {error}</p>
      )}

      {!loading && orders.length === 0 && (
        <p className="text-zinc-600">No orders found. Place an order first.</p>
      )}

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white border rounded-lg p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Order #{order.id}</h2>
                <p className="text-sm text-zinc-600">Placed on {new Date(order.created_at).toLocaleString()}</p>
              </div>
              <div className="text-sm text-zinc-700">
                <p>Status: <span className="font-medium">{order.status}</span></p>
                <p>Total: <span className="font-medium">{formatRupees(order.total_amount)}</span></p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm font-medium">Shipping Address</p>
                <p className="text-sm text-zinc-600">
                  {order.shipping_address}, {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}, {order.shipping_country}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">Payment</p>
                <p className="text-sm text-zinc-600">{order.payment_method || "N/A"}</p>
              </div>
            </div>

            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 border-t pt-3">
                  <img src={item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded" />
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-zinc-600">{item.quantity} x {formatRupees(item.price)} = {formatRupees(item.total)}</p>
                    <p className="text-xs text-zinc-500">Size: {item.size}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
