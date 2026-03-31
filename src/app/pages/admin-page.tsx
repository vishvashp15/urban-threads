import { FormEvent, useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { Product } from "../context/cart-context";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function AdminPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        navigate("/login");
      } else if (user?.email !== "admin@gmail.com") {
        navigate("/");
      }
    }
  }, [loading, isAuthenticated, user, navigate]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("shoes");
  const [gender, setGender] = useState("mens");
  const [sizes, setSizes] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [stock, setStock] = useState(100);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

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
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("shoes");
    setGender("mens");
    setSizes("");
    setImageFile(null);
    setStock(100);
    setEditingProductId(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name || !description || !price || !sizes || !imageFile) {
      setStatus("error");
      setMessage("Please complete all required fields.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", price.toString());
    formData.append("category", category);
    formData.append("gender", gender);
    formData.append("sizes", sizes);
    formData.append("stock", stock.toString());
    formData.append("image", imageFile);

    setStatus("pending");

    try {
      const method = editingProductId ? "PUT" : "POST";
      const url = editingProductId 
        ? `${API_BASE}/api/products/${editingProductId}`
        : `${API_BASE}/api/products`;

      const response = await fetch(url, {
        method,
        body: formData,
      });

      const json = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(editingProductId ? "Product updated successfully!" : "Product added successfully!");
        resetForm();
        fetchProducts();
        setTimeout(() => setStatus("idle"), 3000);
      } else {
        setStatus("error");
        setMessage(json.error || "Unable to add product.");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Network error: could not reach backend.");
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setCategory(product.category);
    setGender(product.gender || "mens");
    setSizes((product.sizes || []).join(","));
    setStock(product.stock);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await fetch(`${API_BASE}/api/products/${id}`, { method: "DELETE" });
      fetchProducts();
    } catch (e) {
      console.error("Error deleting product", e);
    }
  };

  const handleToggleStock = async (id: number, currentStock: number) => {
    try {
      const newStock = currentStock > 0 ? 0 : 100;
      const formData = new FormData();
      formData.append("stock", newStock.toString());
      await fetch(`${API_BASE}/api/products/${id}`, {
        method: "PUT",
        body: formData,
      });
      fetchProducts();
    } catch (e) {
      console.error("Error toggling stock", e);
    }
  };

  if (loading || !isAuthenticated || user?.email !== "admin@gmail.com") {
    return <div className="p-12 text-center text-zinc-500">Verifying authorization...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-6">Admin: {editingProductId ? "Edit Product" : "Add Product"}</h1>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white shadow rounded-lg p-6 mb-12">
        <div>
          <label className="block text-sm font-medium text-zinc-700">Product Name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full rounded-lg border px-3 py-2"
            placeholder="e.g. Blue Sneakers"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">Description *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full rounded-lg border px-3 py-2"
            placeholder="Write a short description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Price (INR) *</label>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              type="number"
              step="0.01"
              className="mt-1 block w-full rounded-lg border px-3 py-2"
              placeholder="e.g. 149.99"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Stock</label>
            <input
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              type="number"
              min={0}
              className="mt-1 block w-full rounded-lg border px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 block w-full rounded-lg border px-3 py-2"
            >
              <option value="shoes">Shoes</option>
              <option value="clothes">Clothes</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">Gender *</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-1 block w-full rounded-lg border px-3 py-2"
            >
              <option value="mens">Mens</option>
              <option value="womens">Womens</option>

            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              {category === "clothes" ? "Clothing Sizes (comma-separated) *" : "Shoe Sizes (comma-separated) *"}
            </label>
            <input
              value={sizes}
              onChange={(e) => setSizes(e.target.value)}
              className="mt-1 block w-full rounded-lg border px-3 py-2"
              placeholder={category === "clothes" ? "e.g. S,M,L,XL" : "e.g. 7,8,9,10,11"}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">Product Image Upload *</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full rounded-lg border px-3 py-2"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-800 transition"
            disabled={status === "pending"}
          >
            {status === "pending" ? "Saving..." : (editingProductId ? "Update Product" : "Add Product")}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="text-zinc-700 hover:text-zinc-900"
          >
            Clear / Cancel
          </button>
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg ${
              status === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {message}
          </div>
        )}
      </form>

      <h2 className="text-3xl font-bold mb-6 pt-6 border-t">Manage Products</h2>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <ul className="divide-y divide-zinc-200">
          {products.map((p) => (
            <li key={p.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src={p.image.startsWith("/") ? `${API_BASE}${p.image}` : p.image} alt={p.name} className="w-16 h-16 object-cover rounded" />
                <div>
                  <h3 className="font-semibold text-lg">{p.name}</h3>
                  <p className="text-zinc-500 text-sm capitalize">{p.category} | {p.gender} | ₹{p.price}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 text-sm rounded-full ${p.stock > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {p.stock > 0 ? "Available" : "Unavailable"}
                </span>

                <button
                  onClick={() => handleToggleStock(p.id, p.stock)}
                  className="px-3 py-1 border rounded text-sm hover:bg-zinc-50 transition"
                >
                  {p.stock > 0 ? "Mark Unavailable" : "Mark Available"}
                </button>
                <button
                  onClick={() => handleEdit(p)}
                  className="px-3 py-1 border border-zinc-900 bg-zinc-900 text-white rounded text-sm hover:bg-zinc-800 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="px-3 py-1 border border-red-600 text-red-600 rounded text-sm hover:bg-red-50 transition"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
          {products.length === 0 && (
             <li className="p-8 text-center text-zinc-500">No products found. Add one above!</li>
          )}
        </ul>
      </div>

    </div>
  );
}
