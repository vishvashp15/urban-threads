import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useCart } from "../context/cart-context";
import { formatRupees } from "../currency";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) {
        setError("Invalid product id.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/api/products/${id}`);
        if (!response.ok) {
          setError("Product not found.");
        } else {
          const data = await response.json();
          if (data.success) {
            setProduct(data.data);
          } else {
            setError(data.error || "Product not found.");
          }
        }
      } catch (err) {
        setError("Unable to load product.");
      }

      // Load all products for the related section.
      try {
        const listResponse = await fetch(`${API_BASE}/api/products`);
        if (listResponse.ok) {
          const listData = await listResponse.json();
          if (listData.success) {
            setAllProducts(listData.data);
          }
        }
      } catch (err) {
        setAllProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl mb-4">Loading product...</h1>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl mb-4">{error || "Product not found"}</h1>
        <Link to="/products" className="text-zinc-600 hover:text-zinc-900">
          Back to products
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      alert("This item is out of stock!");
      return;
    }
    if (!selectedSize) {
      alert("Please select size");
      return;
    }

    const selectedColor = product.colors?.[0] || "Default";
    addToCart(product, selectedSize, selectedColor);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="aspect-square bg-zinc-100 rounded-lg overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Details */}
        <div>
          <p className="text-sm text-zinc-500 uppercase mb-2">
            {product.category} • {product.gender}
          </p>
          <h1 className="text-4xl mb-4">{product.name}</h1>
          <p className="text-3xl text-zinc-900 mb-6">
            {formatRupees(product.price)}
          </p>
          <p className="text-zinc-600 mb-8">{product.description}</p>

          {/* Size Selection */}
          <div className="mb-6">
            <label className="block mb-3">Select Size</label>
            <div className="flex gap-2 flex-wrap">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 border rounded-lg transition-colors ${
                    selectedSize === size
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`w-full py-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
              product.stock <= 0 
                ? "bg-zinc-300 text-zinc-500 cursor-not-allowed" 
                : "bg-zinc-900 text-white hover:bg-zinc-800"
            }`}
          >
            {product.stock <= 0 ? "Out of Stock" : (
              <>
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </>
            )}
          </button>

          {showSuccess && (
            <div className="mt-4 p-4 bg-green-100 text-green-800 rounded-lg">
              Product added to cart!
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-16">
        <h2 className="text-2xl mb-6">You May Also Like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {allProducts
            .filter((p) => p.category === product.category && p.id !== product.id)
            .slice(0, 4)
            .map((relatedProduct) => (
              <Link
                key={relatedProduct.id}
                to={`/products/${relatedProduct.id}`}
                className="group block bg-white rounded-lg overflow-hidden border hover:shadow-lg transition-shadow"
              >
                <div className="aspect-square overflow-hidden bg-zinc-100">
                  <img
                    src={relatedProduct.image}
                    alt={relatedProduct.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="mb-2">{relatedProduct.name}</p>
                  <p className="text-zinc-900">
                    {formatRupees(relatedProduct.price)}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
