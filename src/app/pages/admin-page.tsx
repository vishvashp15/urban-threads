import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import { Separator } from "../components/ui/separator";
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
    SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
    SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "../components/ui/sidebar";
import { Textarea } from "../components/ui/textarea";
import { useAuth } from "../context/auth-context";
import { Product } from "../context/cart-context";
import { formatRupees } from "../currency";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function AdminPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("shoes");
  const [gender, setGender] = useState("mens");
  const [sizes, setSizes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [stock, setStock] = useState(100);
  const [offerPercent, setOfferPercent] = useState(0);
  const [offerLabel, setOfferLabel] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<"dashboard" | "products" | "add" | "orders" | "users" | "contacts" | "returns" | "reviews">("dashboard");
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [contacts, setContacts] = useState<any[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [returns, setReturns] = useState<any[]>([]);
  const [returnsLoading, setReturnsLoading] = useState(false);
  const [allReviews, setAllReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<number | "all">("all");

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) navigate("/login");
      else if (user?.email !== "admin@gmail.com") navigate("/");
    }
  }, [loading, isAuthenticated, user, navigate]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.data || []);
      }
    } catch (e) {
      console.error("Failed to fetch products", e);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchAllOrders();
    fetchAllUsers();
    fetchContacts();
    fetchReturns();
    fetchAllReviews();
  }, []);

  const fetchAllOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/orders`);
      if (res.ok) {
        const data = await res.json();
        const sorted = (data.data || []).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setAllOrders(sorted);
      }
    } catch (e) { console.error(e); }
    finally { setOrdersLoading(false); }
  };

  const fetchAllUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/users`);
      if (res.ok) {
        const data = await res.json();
        setAllUsers(data.data || []);
      }
    } catch (e) { console.error(e); }
    finally { setUsersLoading(false); }
  };

  const fetchContacts = async () => {
    setContactsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`);
      if (res.ok) {
        const data = await res.json();
        setContacts(data.data || []);
      }
    } catch (e) { console.error(e); }
    finally { setContactsLoading(false); }
  };

  const fetchReturns = async () => {
    setReturnsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/returns`);
      if (res.ok) {
        const data = await res.json();
        setReturns(data.data || []);
      }
    } catch (e) { console.error(e); }
    finally { setReturnsLoading(false); }
  };

  const fetchAllReviews = async () => {
    setReviewsLoading(true);
    try {
      // Fetch reviews for all products
      const prodRes = await fetch(`${API_BASE}/api/products`);
      if (!prodRes.ok) return;
      const prodData = await prodRes.json();
      const prods = prodData.data || [];
      const allRevs: any[] = [];
      await Promise.all(prods.map(async (p: any) => {
        const res = await fetch(`${API_BASE}/api/products/${p.id}/reviews`);
        if (res.ok) {
          const data = await res.json();
          (data.data || []).forEach((r: any) => allRevs.push({ ...r, product: p }));
        }
      }));
      allRevs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setAllReviews(allRevs);
    } catch (e) { console.error(e); }
    finally { setReviewsLoading(false); }
  };

  const deleteReview = async (reviewId: number) => {
    if (!confirm("Delete this review?")) return;
    await fetch(`${API_BASE}/api/reviews/${reviewId}`, { method: "DELETE" });
    setAllReviews(prev => prev.filter(r => r.id !== reviewId));
  };

  const updateReturnStatus = async (returnId: number, status: string) => {
    await fetch(`${API_BASE}/api/returns/${returnId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setReturns(prev => prev.map(r => r.id === returnId ? { ...r, status } : r));
  };

  const markContactRead = async (id: number) => {
    await fetch(`${API_BASE}/api/contact/${id}/read`, { method: "PUT" });
    setContacts(prev => prev.map(c => c.id === id ? { ...c, is_read: true } : c));
  };

  const deleteContact = async (id: number) => {
    await fetch(`${API_BASE}/api/contact/${id}`, { method: "DELETE" });
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`${API_BASE}/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setAllOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (e) { console.error(e); }
    finally { setUpdatingOrderId(null); }
  };

  const resetForm = () => {
    setName(""); setDescription(""); setPrice(""); setCategory("shoes");
    setGender("mens"); setSizes(""); setImageFile(null); setStock(100);
    setOfferPercent(0); setOfferLabel("");
    setEditingProductId(null); setMessage(""); setStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !description || !price || !sizes) {
      setStatus("error"); setMessage("Please fill all required fields."); return;
    }
    if (!editingProductId && !imageFile) {
      setStatus("error"); setMessage("Please upload a product image."); return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", price.toString());
    formData.append("category", category);
    formData.append("gender", gender);
    formData.append("sizes", sizes);
    formData.append("stock", stock.toString());
    formData.append("offer_percent", offerPercent.toString());
    formData.append("offer_label", offerLabel);
    if (imageFile) formData.append("image", imageFile);

    setStatus("pending");
    try {
      const method = editingProductId ? "PUT" : "POST";
      const url = editingProductId ? `${API_BASE}/api/products/${editingProductId}` : `${API_BASE}/api/products`;
      const response = await fetch(url, { method, body: formData });
      const json = await response.json();
      if (response.ok) {
        setStatus("success");
        setMessage(editingProductId ? "✅ Product updated!" : "✅ Product added!");
        resetForm();
        fetchProducts();
        setActiveSection("products");
        setTimeout(() => setStatus("idle"), 3000);
      } else {
        setStatus("error"); setMessage(json.error || "Failed to save product.");
      }
    } catch {
      setStatus("error"); setMessage("Network error: backend not reachable.");
    }
  };

  const handleEdit = (product: any) => {
    setEditingProductId(product.id);
    setName(product.name); setDescription(product.description);
    setPrice(product.price.toString()); setCategory(product.category);
    setGender(product.gender || "mens"); setSizes((product.sizes || []).join(","));
    setStock(product.stock);
    setOfferPercent(product.offer_percent || 0);
    setOfferLabel(product.offer_label || "");
    setActiveSection("add");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`${API_BASE}/api/products/${id}`, { method: "DELETE" });
    fetchProducts();
  };

  const handleToggleStock = async (id: number, currentStock: number) => {
    const formData = new FormData();
    formData.append("stock", currentStock > 0 ? "0" : "100");
    await fetch(`${API_BASE}/api/products/${id}`, { method: "PUT", body: formData });
    fetchProducts();
  };

  if (loading || !isAuthenticated || user?.email !== "admin@gmail.com") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f1f3f6" }}>
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-3" style={{ animation: "spin 2s linear infinite" }}>🔐</div>
          <p className="text-gray-600 font-medium">Verifying authorization...</p>
        </div>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  const filtered = products.filter(p => {
    const matchCat = filterCat === "all" || p.category === filterCat;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const stats = {
    total: products.length,
    inStock: products.filter(p => p.stock > 0).length,
    outOfStock: products.filter(p => p.stock <= 0).length,
    shoes: products.filter(p => p.category === "shoes").length,
    clothes: products.filter(p => p.category === "clothes").length,
    pendingOrders: allOrders.filter(o => o.status === "pending").length,
    totalUsers: allUsers.length,
    unreadContacts: contacts.filter(c => !c.is_read).length,
    pendingReturns: returns.filter(r => r.status === "pending").length,
    totalReviews: allReviews.length,
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gray-50">
        <Sidebar className="border-r bg-gradient-to-b from-blue-50 to-purple-50">
          <SidebarHeader className="border-b px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback className="bg-white text-blue-600 font-bold">A</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-sm font-bold">Admin Panel</h2>
                <p className="text-xs opacity-90">{user?.email}</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-blue-700 font-semibold">Management</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setActiveSection("dashboard")}
                      isActive={activeSection === "dashboard"}
                      className="hover:bg-blue-100 data-[active=true]:bg-blue-200 data-[active=true]:text-blue-800"
                    >
                      📊 Dashboard
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("products"); resetForm(); }}
                      isActive={activeSection === "products"}
                      className="hover:bg-green-100 data-[active=true]:bg-green-200 data-[active=true]:text-green-800"
                    >
                      📦 Products ({products.length})
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => setActiveSection("add")}
                      isActive={activeSection === "add"}
                      className="hover:bg-orange-100 data-[active=true]:bg-orange-200 data-[active=true]:text-orange-800"
                    >
                      {editingProductId ? "✏️ Edit Product" : "➕ Add Product"}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("orders"); fetchAllOrders(); }}
                      isActive={activeSection === "orders"}
                      className="hover:bg-purple-100 data-[active=true]:bg-purple-200 data-[active=true]:text-purple-800 relative"
                    >
                      🧾 Orders {allOrders.length > 0 ? `(${allOrders.length})` : ""}
                      {stats.pendingOrders > 0 && (
                        <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 py-0 min-w-[18px] h-[18px] flex items-center justify-center">
                          {stats.pendingOrders}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("users"); fetchAllUsers(); }}
                      isActive={activeSection === "users"}
                      className="hover:bg-pink-100 data-[active=true]:bg-pink-200 data-[active=true]:text-pink-800"
                    >
                      👥 Users ({allUsers.length})
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("contacts"); fetchContacts(); }}
                      isActive={activeSection === "contacts"}
                      className="hover:bg-teal-100 data-[active=true]:bg-teal-200 data-[active=true]:text-teal-800 relative"
                    >
                      ✉️ Contact Messages
                      {stats.unreadContacts > 0 && (
                        <Badge className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0 min-w-[18px] h-[18px] flex items-center justify-center">
                          {stats.unreadContacts}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("returns"); fetchReturns(); }}
                      isActive={activeSection === "returns"}
                      className="hover:bg-orange-100 data-[active=true]:bg-orange-200 data-[active=true]:text-orange-800 relative"
                    >
                      ↩️ Returns & Refunds
                      {stats.pendingReturns > 0 && (
                        <Badge className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0 min-w-[18px] h-[18px] flex items-center justify-center">
                          {stats.pendingReturns}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => { setActiveSection("reviews"); fetchAllReviews(); }}
                      isActive={activeSection === "reviews"}
                      className="hover:bg-yellow-100 data-[active=true]:bg-yellow-200 data-[active=true]:text-yellow-800"
                    >
                      ⭐ Reviews ({allReviews.length})
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t p-4 bg-gradient-to-r from-gray-50 to-gray-100">
            <Button variant="outline" onClick={() => navigate("/")} className="w-full hover:bg-blue-50">
              ← Back to Store
            </Button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 overflow-auto">
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <SidebarTrigger />
              <h1 className="text-2xl font-bold">
                {activeSection === "dashboard" && "Dashboard"}
                {activeSection === "products" && "Products Management"}
                {activeSection === "add" && (editingProductId ? "Edit Product" : "Add New Product")}
                {activeSection === "orders" && "Orders Management"}
                {activeSection === "users" && "Users Management"}
                {activeSection === "contacts" && "Contact Messages"}
                {activeSection === "returns" && "Returns & Refunds"}
                {activeSection === "reviews" && "⭐ Reviews Management"}
              </h1>
            </div>

            {activeSection === "dashboard" && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
                  {[
                    { label: "Total Products", value: stats.total, color: "blue", icon: "📦" },
                    { label: "In Stock", value: stats.inStock, color: "green", icon: "✅" },
                    { label: "Out of Stock", value: stats.outOfStock, color: "red", icon: "❌" },
                    { label: "Shoes", value: stats.shoes, color: "orange", icon: "👟" },
                    { label: "Clothes", value: stats.clothes, color: "purple", icon: "👕" },
                    { label: "Pending Orders", value: stats.pendingOrders, color: "yellow", icon: "🔔" },
                    { label: "Total Users", value: stats.totalUsers, color: "pink", icon: "👥" },
                    { label: "New Messages", value: stats.unreadContacts, color: "teal", icon: "✉️" },
                    { label: "Pending Returns", value: stats.pendingReturns, color: "orange", icon: "↩️" },
                    { label: "Total Reviews", value: stats.totalReviews, color: "yellow", icon: "⭐" },
                  ].map((s) => (
                    <Card key={s.label} className={`border-l-4 border-l-${s.color}-500`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                            <p className="text-sm text-gray-500">{s.label}</p>
                          </div>
                          <div className="text-3xl">{s.icon}</div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Button onClick={() => setActiveSection("add")} className="h-20 flex-col gap-2">
                        <span className="text-2xl">➕</span>
                        Add Product
                      </Button>
                      <Button onClick={() => setActiveSection("products")} variant="outline" className="h-20 flex-col gap-2">
                        <span className="text-2xl">📦</span>
                        Manage Products
                      </Button>
                      <Button onClick={() => { setActiveSection("orders"); fetchAllOrders(); }} variant="outline" className="h-20 flex-col gap-2">
                        <span className="text-2xl">🧾</span>
                        View Orders
                      </Button>
                      <Button onClick={() => { setActiveSection("users"); fetchAllUsers(); }} variant="outline" className="h-20 flex-col gap-2">
                        <span className="text-2xl">👥</span>
                        Manage Users
                      </Button>
                      <Button onClick={() => { setActiveSection("contacts"); fetchContacts(); }} variant="outline" className="h-20 flex-col gap-2">
                        <span className="text-2xl">✉️</span>
                        Contact Messages {stats.unreadContacts > 0 && `(${stats.unreadContacts} new)`}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeSection === "products" && (
              <Card>
                <CardHeader>
                  <CardTitle>Products Management</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Search & Filter */}
                  <div className="flex gap-3 mb-4 flex-wrap">
                    <Input
                      type="text"
                      placeholder="🔍 Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 min-w-48"
                    />
                    {["all", "shoes", "clothes"].map(c => (
                      <Button
                        key={c}
                        variant={filterCat === c ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilterCat(c)}
                      >
                        {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
                      </Button>
                    ))}
                  </div>

                  {/* Product Table */}
                  <div className="overflow-x-auto rounded border">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Product</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Category</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Price</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Offer</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Stock</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filtered.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.image.startsWith("/") ? `${API_BASE}${p.image}` : p.image}
                                  alt={p.name}
                                  className="w-12 h-12 object-cover rounded border"
                                />
                                <div>
                                  <p className="font-medium text-gray-800 line-clamp-1 max-w-48">{p.name}</p>
                                  <p className="text-xs text-gray-500 capitalize">{p.gender}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={p.category === "shoes" ? "default" : "secondary"}>
                                {p.category}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 font-bold text-gray-900">{formatRupees(p.price)}</td>
                            <td className="px-4 py-3">
                              {(p as any).offer_percent > 0 ? (
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white w-fit" style={{ background: "linear-gradient(135deg,#e65100,#fb641b)" }}>
                                    {(p as any).offer_percent}% OFF
                                  </span>
                                  {(p as any).offer_label && (
                                    <span className="text-xs text-purple-600 font-semibold">{(p as any).offer_label}</span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-gray-400">No offer</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={p.stock > 0 ? "default" : "destructive"}>
                                {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleToggleStock(p.id, p.stock)}
                                >
                                  {p.stock > 0 ? "Disable" : "Enable"}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleEdit(p)}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDelete(p.id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filtered.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                              <div className="text-4xl mb-2">📦</div>
                              No products found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "orders" && (
              <Card>
                <CardHeader>
                  <CardTitle>All Orders</CardTitle>
                  <Button onClick={fetchAllOrders} variant="outline" size="sm">
                    🔄 Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {ordersLoading && <p className="text-gray-500 text-sm">Loading orders...</p>}
                  {!ordersLoading && allOrders.length === 0 && <p className="text-gray-500 text-sm">No orders yet.</p>}
                  <div className="space-y-4">
                    {allOrders.map((order) => (
                      <Card key={order.id}>
                        <CardHeader className="pb-3">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                              <CardTitle className="text-base">Order #{order.id} — {order.customer_name}</CardTitle>
                              <p className="text-sm text-muted-foreground">{order.customer_email} · {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline">{formatRupees(order.total_amount)}</Badge>
                              <Select
                                value={order.status}
                                disabled={updatingOrderId === order.id}
                                onValueChange={(value) => updateOrderStatus(order.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="shipped">Shipped</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                              {updatingOrderId === order.id && <span className="text-sm text-blue-500">Updating...</span>}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="space-y-2">
                            {(order.items || []).map((item: any) => (
                              <div key={item.id} className="flex items-center gap-3 p-2 rounded border">
                                <img src={item.product?.image} alt={item.product?.name} className="w-10 h-10 object-cover rounded border" />
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{item.product?.name}</p>
                                  <p className="text-xs text-muted-foreground">Qty: {item.quantity} · Size: {item.size} · {formatRupees(item.total)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          <Separator className="my-3" />
                          <p className="text-xs text-muted-foreground">
                            📍 {order.shipping_address}, {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "add" && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {editingProductId ? `✏️ Editing: ${name}` : "➕ Add New Product"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Product Name *</Label>
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Nike Air Max"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="price">Price (₹) *</Label>
                        <Input
                          id="price"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="e.g. 999"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="Write product description..."
                      />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="shoes">Shoes</SelectItem>
                            <SelectItem value="clothes">Clothes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender *</Label>
                        <Select value={gender} onValueChange={setGender}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mens">Mens</SelectItem>
                            <SelectItem value="womens">Womens</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="stock">Stock</Label>
                        <Input
                          id="stock"
                          value={stock}
                          onChange={(e) => setStock(Number(e.target.value))}
                          type="number"
                          min="0"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="sizes">
                          Sizes (comma-separated) * — {category === "clothes" ? "e.g. S,M,L,XL" : "e.g. 7,8,9,10"}
                        </Label>
                        <Input
                          id="sizes"
                          value={sizes}
                          onChange={(e) => setSizes(e.target.value)}
                          placeholder={category === "clothes" ? "S,M,L,XL" : "7,8,9,10"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="image">
                          Product Image {editingProductId ? "(leave empty to keep current)" : "*"}
                        </Label>
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                        />
                      </div>
                    </div>

                    {/* Offer Section */}
                    <div className="rounded-xl border-2 border-dashed border-orange-200 p-4 bg-orange-50">
                      <p className="text-sm font-black text-orange-700 mb-3">🏷️ Special Offer (Optional)</p>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="offer_percent">Discount % (0 = no offer)</Label>
                          <Input
                            id="offer_percent"
                            type="number"
                            min="0"
                            max="90"
                            value={offerPercent}
                            onChange={(e) => setOfferPercent(Number(e.target.value))}
                            placeholder="e.g. 20"
                          />
                          {offerPercent > 0 && (
                            <p className="text-xs text-orange-600 font-semibold">
                              Original price will show as: {formatRupees(Math.round(Number(price) / (1 - offerPercent / 100)))}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="offer_label">Offer Label (shown as badge)</Label>
                          <Input
                            id="offer_label"
                            value={offerLabel}
                            onChange={(e) => setOfferLabel(e.target.value)}
                            placeholder="e.g. Flash Sale, Diwali Offer"
                          />
                          <p className="text-xs text-gray-400">Leave empty to show only % badge</p>
                        </div>
                      </div>
                      {offerPercent > 0 && (
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{ background: "linear-gradient(135deg,#e65100,#fb641b)" }}>
                            {offerPercent}% OFF
                          </span>
                          {offerLabel && (
                            <span className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{ background: "linear-gradient(135deg,#7c3aed,#9c27b0)" }}>
                              🏷️ {offerLabel}
                            </span>
                          )}
                          <span className="text-xs text-gray-500">← Preview on product card</span>
                        </div>
                      )}
                    </div>

                    {status !== "idle" && message && (
                      <div className={`px-4 py-3 rounded text-sm font-medium ${
                        status === "success" ? "bg-green-50 border border-green-300 text-green-700" :
                        status === "error" ? "bg-red-50 border border-red-300 text-red-700" :
                        "bg-blue-50 border border-blue-300 text-blue-700"
                      }`}>
                        {message}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        disabled={status === "pending"}
                      >
                        {status === "pending" ? "Saving..." : editingProductId ? "Update Product" : "Add Product"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => { resetForm(); setActiveSection("products"); }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

                {activeSection === "contacts" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>✉️ Contact Messages ({contacts.length})</CardTitle>
                    <Button onClick={fetchContacts} variant="outline" size="sm">🔄 Refresh</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {contactsLoading && <p className="text-gray-500 text-sm">Loading messages...</p>}
                  {!contactsLoading && contacts.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-5xl mb-3">✉️</div>
                      <p className="text-gray-500 text-sm">No contact messages yet.</p>
                    </div>
                  )}
                  <div className="space-y-3">
                    {contacts.map((msg) => (
                      <div key={msg.id}
                        className="border rounded-xl overflow-hidden transition-all"
                        style={{ borderColor: msg.is_read ? "#e5e7eb" : "#2874f0", background: msg.is_read ? "#fff" : "#eff6ff" }}
                      >
                        <div className="flex items-start justify-between px-4 py-3 gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-black text-sm text-gray-800">{msg.name}</span>
                              <span className="text-xs text-gray-400">{msg.email}</span>
                              {!msg.is_read && (
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">New</span>
                              )}
                              <span className="text-xs text-gray-400 ml-auto">
                                {new Date(msg.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-gray-700 mb-1">📌 {msg.subject}</p>
                            <p className="text-sm text-gray-600 leading-relaxed">{msg.message}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 px-4 py-2 border-t bg-gray-50">
                          {!msg.is_read && (
                            <Button size="sm" variant="outline" onClick={() => markContactRead(msg.id)}
                              className="text-xs text-blue-600 border-blue-300 hover:bg-blue-50">
                              ✓ Mark as Read
                            </Button>
                          )}
                          <a href={`mailto:${msg.email}?subject=Re: ${msg.subject}`}
                            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-green-300 text-green-700 hover:bg-green-50 font-medium transition-colors">
                            📧 Reply
                          </a>
                          <Button size="sm" variant="destructive" onClick={() => deleteContact(msg.id)}
                            className="text-xs ml-auto">
                            🗑 Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "returns" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>↩️ Returns & Refunds ({returns.length})</CardTitle>
                    <Button onClick={fetchReturns} variant="outline" size="sm">🔄 Refresh</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {returnsLoading && <p className="text-gray-500 text-sm">Loading...</p>}
                  {!returnsLoading && returns.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-5xl mb-3">↩️</div>
                      <p className="text-gray-500 text-sm">No return requests yet.</p>
                    </div>
                  )}
                  <div className="overflow-x-auto rounded border">
                    {returns.length > 0 && (
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Order</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Customer</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Reason</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Amount</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Date</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Status</th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {returns.map((r) => (
                            <tr key={r.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium">#{r.order_id}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{r.customer_email}</td>
                              <td className="px-4 py-3">
                                <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
                                  {r.reason.replace(/_/g, " ")}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-bold">{r.order ? formatRupees(r.order.total_amount) : "—"}</td>
                              <td className="px-4 py-3 text-xs text-gray-500">
                                {new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant={r.status === "approved" ? "default" : r.status === "rejected" ? "destructive" : "secondary"}>
                                  {r.status}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                {r.status === "pending" && (
                                  <div className="flex gap-2">
                                    <Button size="sm" onClick={() => updateReturnStatus(r.id, "approved")}
                                      className="bg-green-600 hover:bg-green-700 text-white text-xs">
                                      Approve
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => updateReturnStatus(r.id, "rejected")}
                                      className="text-xs">
                                      Reject
                                    </Button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "reviews" && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <CardTitle>⭐ Reviews Management ({allReviews.length})</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button onClick={fetchAllReviews} variant="outline" size="sm">🔄 Refresh</Button>
                    </div>
                  </div>
                  {/* Product filter */}
                  <div className="flex gap-2 flex-wrap mt-3">
                    <button
                      onClick={() => setReviewFilter("all")}
                      className={`text-xs px-3 py-1.5 rounded-full font-bold border transition-all ${
                        reviewFilter === "all" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                      }`}>
                      All Products
                    </button>
                    {products.map(p => (
                      <button key={p.id}
                        onClick={() => setReviewFilter(p.id)}
                        className={`text-xs px-3 py-1.5 rounded-full font-bold border transition-all ${
                          reviewFilter === p.id ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                        }`}>
                        {p.name.length > 20 ? p.name.slice(0, 20) + "..." : p.name}
                        <span className="ml-1 opacity-70">({allReviews.filter(r => r.product_id === p.id).length})</span>
                      </button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  {reviewsLoading && (
                    <div className="space-y-3">
                      {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
                    </div>
                  )}
                  {!reviewsLoading && allReviews.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-5xl mb-3">⭐</div>
                      <p className="text-gray-500 text-sm">No reviews yet across all products.</p>
                    </div>
                  )}
                  <div className="space-y-3">
                    {allReviews
                      .filter(r => reviewFilter === "all" || r.product_id === reviewFilter)
                      .map(review => (
                        <div key={review.id} className="border rounded-xl overflow-hidden hover:border-blue-200 transition-all">
                          {/* Product info bar */}
                          <div className="flex items-center gap-3 px-4 py-2 border-b" style={{ background: "#f8fafc" }}>
                            <img
                              src={review.product?.image?.startsWith("/") ? `${API_BASE}${review.product.image}` : review.product?.image}
                              alt={review.product?.name}
                              className="w-8 h-8 rounded-lg object-cover border"
                            />
                            <p className="text-xs font-bold text-blue-700 flex-1 line-clamp-1">{review.product?.name}</p>
                            <span className="text-xs text-gray-400">
                              {new Date(review.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </span>
                          </div>
                          {/* Review content */}
                          <div className="px-4 py-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-xs flex-shrink-0"
                                  style={{ background: `hsl(${(review.username?.charCodeAt(0) * 37) % 360}, 65%, 50%)` }}>
                                  {review.username?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-black text-gray-800">{review.username}</p>
                                  <div className="flex gap-0.5">
                                    {[1,2,3,4,5].map(s => (
                                      <span key={s} className="text-xs" style={{ color: s <= review.rating ? "#f59e0b" : "#d1d5db" }}>★</span>
                                    ))}
                                    <span className="text-xs text-gray-400 ml-1">{review.rating}/5</span>
                                  </div>
                                </div>
                              </div>
                              <Button size="sm" variant="destructive" onClick={() => deleteReview(review.id)} className="text-xs flex-shrink-0">
                                🗑 Delete
                              </Button>
                            </div>
                            <p className="text-sm font-bold text-gray-800 mt-1">{review.title}</p>
                            <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{review.body}</p>
                            {/* Review images */}
                            {review.images && review.images.length > 0 && (
                              <div className="flex gap-2 mt-2 flex-wrap">
                                {review.images.map((img: string, i: number) => (
                                  <a key={i} href={img.startsWith("/") ? `${API_BASE}${img}` : img} target="_blank" rel="noreferrer">
                                    <img
                                      src={img.startsWith("/") ? `${API_BASE}${img}` : img}
                                      alt={`review-img-${i}`}
                                      className="w-16 h-16 object-cover rounded-lg border hover:scale-105 transition-transform"
                                    />
                                  </a>
                                ))}
                              </div>
                            )}
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-xs text-gray-400">👍 Helpful: {review.helpful_count}</span>
                              {review.verified_purchase && (
                                <span className="text-xs text-green-600 font-bold">✅ Verified Purchase</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeSection === "users" && (
              <Card>
                <CardHeader>
                  <CardTitle>Users Management</CardTitle>
                  <Button onClick={fetchAllUsers} variant="outline" size="sm">
                    🔄 Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  {usersLoading && <p className="text-gray-500 text-sm">Loading users...</p>}
                  {!usersLoading && allUsers.length === 0 && <p className="text-gray-500 text-sm">No users found.</p>}
                  <div className="overflow-x-auto rounded border">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">User</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Email</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Phone</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Status</th>
                          <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {allUsers.map((user: any) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                                    {user.first_name?.[0] || user.username?.[0] || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-gray-800">
                                    {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username}
                                  </p>
                                  <p className="text-xs text-gray-500">@{user.username}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm text-gray-800">{user.email}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm text-gray-800">{user.phone || "—"}</p>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={user.is_active ? "default" : "secondary"}>
                                {user.is_active ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-sm text-gray-600">
                                {new Date(user.created_at).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric"
                                })}
                              </p>
                            </td>
                          </tr>
                        ))}
                        {allUsers.length === 0 && !usersLoading && (
                          <tr>
                            <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                              <div className="text-4xl mb-2">👥</div>
                              No users found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
