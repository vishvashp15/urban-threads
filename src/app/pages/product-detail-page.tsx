import { ArrowLeft, ShoppingCart, Zap, Star, ThumbsUp, CheckCircle, Camera, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "../context/auth-context";
import { useCart } from "../context/cart-context";
import { formatRupees } from "../currency";
import { LoginModal } from "../components/login-modal";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function StarRating({ value, onChange, size = 24 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(i => (
        <button key={i} type="button"
          onClick={() => onChange?.(i)}
          onMouseEnter={() => onChange && setHover(i)}
          onMouseLeave={() => onChange && setHover(0)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          style={{ background: "none", border: "none", padding: 0 }}
        >
          <Star
            style={{ width: size, height: size }}
            fill={(hover || value) >= i ? "#f59e0b" : "none"}
            stroke={(hover || value) >= i ? "#f59e0b" : "#d1d5db"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewsSection({ productId, user }: { productId: string; user: any }) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({ total: 0, average: 0, distribution: {} });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [helpfulClicked, setHelpfulClicked] = useState<Set<number>>(new Set());
  const [form, setForm] = useState({ rating: 0, title: "", body: "" });
  const [formError, setFormError] = useState("");
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/products/${productId}/reviews`);
      const data = await res.json();
      if (data.success) { setReviews(data.data); setSummary(data.summary); }
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReviews(); }, [productId]);

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 5 - reviewImages.length;
    const newFiles = files.slice(0, remaining);
    setReviewImages(prev => [...prev, ...newFiles]);
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => setImagePreviews(prev => [...prev, ev.target?.result as string]);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeImage = (idx: number) => {
    setReviewImages(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.rating) { setFormError("Please select a star rating"); return; }
    if (!form.title.trim()) { setFormError("Please add a review title"); return; }
    if (form.body.trim().length < 10) { setFormError("Review must be at least 10 characters"); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("username", user ? (user.first_name || user.username) : "Anonymous");
      fd.append("user_id", user?.id ? String(user.id) : "");
      fd.append("rating", String(form.rating));
      fd.append("title", form.title);
      fd.append("body", form.body);
      fd.append("verified_purchase", "false");
      reviewImages.forEach(img => fd.append("images", img));

      const res = await fetch(`${API_BASE}/api/products/${productId}/reviews`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmitted(true);
      setShowForm(false);
      setForm({ rating: 0, title: "", body: "" });
      setReviewImages([]);
      setImagePreviews([]);
      fetchReviews();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to submit");
    } finally { setSubmitting(false); }
  };

  const markHelpful = async (reviewId: number) => {
    if (helpfulClicked.has(reviewId)) return;
    await fetch(`${API_BASE}/api/reviews/${reviewId}/helpful`, { method: "PUT" });
    setHelpfulClicked(prev => new Set([...prev, reviewId]));
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, helpful_count: r.helpful_count + 1 } : r));
  };

  const ratingLabels = ["Terrible", "Poor", "Average", "Good", "Excellent"];

  return (
    <div className="mt-4 bg-white rounded-2xl shadow-sm overflow-hidden" style={{ animation: "fadeInUp 0.5s ease 0.15s both" }}>
      <div className="px-6 py-4 border-b flex items-center justify-between"
        style={{ background: "linear-gradient(135deg,#f8fafc,#f0f7ff)" }}>
        <div>
          <h2 className="text-base font-black text-gray-800">⭐ Ratings & Reviews</h2>
          <p className="text-xs text-gray-400">{summary.total} review{summary.total !== 1 ? "s" : ""}</p>
        </div>
        {!submitted ? (
          <button onClick={() => setShowForm(f => !f)}
            className="text-xs font-black px-4 py-2 rounded-xl text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>
            {showForm ? "Cancel" : "✍️ Write Review"}
          </button>
        ) : (
          <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">✅ Review Submitted!</span>
        )}
      </div>

      <div className="p-6">
        {/* Summary */}
        {summary.total > 0 && (
          <div className="flex flex-col sm:flex-row gap-6 mb-6 p-4 rounded-xl" style={{ background: "#f8fafc" }}>
            <div className="text-center flex-shrink-0">
              <p className="text-5xl font-black text-gray-900">{summary.average}</p>
              <StarRating value={Math.round(summary.average)} size={18} />
              <p className="text-xs text-gray-400 mt-1">{summary.total} ratings</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5,4,3,2,1].map(star => {
                const count = summary.distribution?.[String(star)] || 0;
                const pct = summary.total ? Math.round((count / summary.total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-4">{star}</span>
                    <Star className="w-3 h-3 fill-yellow-400 stroke-yellow-400" />
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: star >= 4 ? "#22c55e" : star === 3 ? "#f59e0b" : "#ef4444" }} />
                    </div>
                    <span className="text-xs text-gray-400 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Write Review Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-xl border-2 border-blue-100 bg-blue-50"
            style={{ animation: "fadeInUp 0.3s ease" }}>
            <p className="text-sm font-black text-gray-800 mb-4">✍️ Write Your Review</p>
            <div className="mb-3">
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Your Rating *</label>
              <div className="flex items-center gap-3">
                <StarRating value={form.rating} onChange={v => setForm(f => ({ ...f, rating: v }))} size={32} />
                {form.rating > 0 && (
                  <span className="text-sm font-bold text-yellow-600">{ratingLabels[form.rating - 1]}</span>
                )}
              </div>
            </div>
            <div className="mb-3">
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Review Title *</label>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Summarize your experience..."
                className="w-full px-4 py-2.5 border-2 border-gray-100 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white transition-all" />
            </div>
            <div className="mb-3">
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Your Review *</label>
              <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                rows={4} placeholder="Share your experience with this product..."
                className="w-full px-4 py-2.5 border-2 border-gray-100 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white transition-all resize-none" />
              <p className="text-xs text-gray-400 mt-1">{form.body.length} characters (min 10)</p>
            </div>

            {/* Image Upload */}
            <div className="mb-3">
              <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">
                📷 Add Photos (optional, max 5)
              </label>
              <div className="flex flex-wrap gap-2">
                {imagePreviews.map((src, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-blue-200 group">
                    <img src={src} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(idx)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {reviewImages.length < 5 && (
                  <label className="w-20 h-20 rounded-xl border-2 border-dashed border-blue-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all">
                    <Camera className="w-6 h-6 text-blue-400 mb-1" />
                    <span className="text-xs text-blue-400 font-bold">Add</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageAdd} />
                  </label>
                )}
              </div>
              {reviewImages.length > 0 && (
                <p className="text-xs text-gray-400 mt-1">{reviewImages.length}/5 photos added</p>
              )}
            </div>
            {formError && (
              <div className="mb-3 text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">❌ {formError}</div>
            )}
            <button type="submit" disabled={submitting}
              className="w-full py-3 text-white font-black rounded-xl text-sm disabled:opacity-60 transition-all hover:opacity-90 active:scale-95"
              style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)", boxShadow: "0 4px 16px rgba(40,116,240,0.3)" }}>
              {submitting
                ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</span>
                : "SUBMIT REVIEW →"}
            </button>
          </form>
        )}

        {/* Reviews List */}
        {loading ? (
          <div className="space-y-3">
            {[1,2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-5xl mb-3">💬</div>
            <p className="text-gray-500 font-semibold">No reviews yet</p>
            <p className="text-gray-400 text-sm mt-1">Be the first to review this product!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review, idx) => (
              <div key={review.id}
                className="p-4 rounded-xl border border-gray-100 hover:border-blue-100 transition-all"
                style={{ animation: `fadeInUp 0.3s ease ${idx * 0.05}s both` }}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0"
                      style={{ background: `hsl(${(review.username.charCodeAt(0) * 37) % 360}, 65%, 50%)` }}>
                      {review.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-gray-800">{review.username}</p>
                        {review.verified_purchase && (
                          <span className="flex items-center gap-1 text-xs text-green-600 font-bold">
                            <CheckCircle className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating value={review.rating} size={14} />
                        <span className="text-xs text-gray-400">
                          {new Date(review.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-sm font-bold text-gray-800 mb-1">{review.title}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{review.body}</p>

                {/* Review Images */}
                {review.images && review.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {review.images.map((img: string, i: number) => (
                      <a key={i} href={img.startsWith('/') ? `${API_BASE}${img}` : img} target="_blank" rel="noreferrer"
                        className="block w-20 h-20 rounded-xl overflow-hidden border-2 border-gray-100 hover:border-blue-300 transition-all hover:scale-105">
                        <img
                          src={img.startsWith('/') ? `${API_BASE}${img}` : img}
                          alt={`review-img-${i}`}
                          className="w-full h-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => markHelpful(review.id)}
                    disabled={helpfulClicked.has(review.id)}
                    className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    Helpful ({review.helpful_count})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [product, setProduct] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [pendingAction, setPendingAction] = useState<"cart" | "buynow" | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [summary, setSummary] = useState({ average: 0, total: 0 });

  useEffect(() => {
    setImgLoaded(false);
    const loadProduct = async () => {
      if (!id) { setError("Invalid product id."); setLoading(false); return; }
      try {
        const response = await fetch(`${API_BASE}/api/products/${id}`);
        if (!response.ok) setError("Product not found.");
        else {
          const data = await response.json();
          if (data.success) setProduct(data.data);
          else setError(data.error || "Product not found.");
        }
      } catch { setError("Unable to load product."); }
      try {
        const listResponse = await fetch(`${API_BASE}/api/products`);
        if (listResponse.ok) {
          const listData = await listResponse.json();
          if (listData.success) setAllProducts(listData.data);
        }
      } catch { setAllProducts([]); }
      // Fetch review summary
      try {
        const revRes = await fetch(`${API_BASE}/api/products/${id}/reviews`);
        if (revRes.ok) { const revData = await revRes.json(); setSummary(revData.summary); }
      } catch {}
      finally { setLoading(false); }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen py-4" style={{ background: "#f1f3f6" }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="bg-gray-100 animate-pulse" style={{ minHeight: 400 }} />
              <div className="p-8 space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: `${80 - i * 10}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#f1f3f6" }}>
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">😕</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">{error || "Product not found"}</h1>
          <Link to="/products" className="text-blue-600 text-sm hover:underline">← Back to products</Link>
        </div>
      </div>
    );
  }

  const hasOffer = (product.offer_percent ?? 0) > 0;
  const offerLabel = product.offer_label || null;

  const isAdmin = user?.email === "admin@gmail.com";

  const doAddToCart = () => {
    addToCart(product, selectedSize, product.colors?.[0] || "Default");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const doBuyNow = () => {
    addToCart(product, selectedSize, product.colors?.[0] || "Default");
    navigate("/checkout");
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) { alert("This item is out of stock!"); return; }
    if (!selectedSize) { alert("Please select a size first"); return; }
    if (!isAuthenticated) { setPendingAction("cart"); setShowLogin(true); return; }
    doAddToCart();
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) { alert("This item is out of stock!"); return; }
    if (!selectedSize) { alert("Please select a size first"); return; }
    if (!isAuthenticated) { setPendingAction("buynow"); setShowLogin(true); return; }
    doBuyNow();
  };

  const handleLoginSuccess = () => {
    if (pendingAction === "cart") doAddToCart();
    else if (pendingAction === "buynow") doBuyNow();
    setPendingAction(null);
  };

  return (
    <div className="min-h-screen py-4" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}`}</style>
      {showLogin && (
        <LoginModal onClose={() => { setShowLogin(false); setPendingAction(null); }} onSuccess={handleLoginSuccess} />
      )}

      <div className="max-w-6xl mx-auto px-4">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-blue-600 text-sm mb-4 hover:underline font-bold transition-all hover:gap-2.5">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ animation: "fadeInUp 0.4s ease" }}>
          <div className="grid md:grid-cols-2">
            {/* Image */}
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-8 border-r border-gray-100 relative overflow-hidden" style={{ minHeight: 420 }}>
              <img
                src={product.image} alt={product.name}
                onLoad={() => setImgLoaded(true)}
                className="max-h-96 w-full object-contain transition-all duration-700"
                style={{ opacity: imgLoaded ? 1 : 0, transform: imgLoaded ? "scale(1)" : "scale(0.95)" }}
              />
              {!imgLoaded && <div className="absolute inset-0 bg-gray-100 animate-pulse" />}
              {product.stock <= 0 && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <span className="bg-red-600 text-white font-bold px-6 py-2 rounded-full text-lg shadow-lg">OUT OF STOCK</span>
                </div>
              )}
              {product.stock > 0 && hasOffer && (
                <div className="absolute top-4 left-4 flex flex-col gap-1">
                  <span className="text-white text-sm font-bold px-3 py-1 rounded-full shadow"
                    style={{ background: "linear-gradient(135deg,#e65100,#fb641b)" }}>
                    {product.offer_percent}% OFF
                  </span>
                  {offerLabel && (
                    <span className="text-white text-xs font-bold px-3 py-1 rounded-full shadow"
                      style={{ background: "linear-gradient(135deg,#7c3aed,#9c27b0)" }}>
                      🏷️ {offerLabel}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-8">
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{product.category} • {product.gender}</p>
              <h1 className="text-2xl font-bold text-gray-900 mb-3 leading-snug">{product.name}</h1>

              {/* Rating — dynamic */}
              <div className="flex items-center gap-2 mb-5">
                <span className="text-white text-xs px-2.5 py-1 rounded-full font-bold"
                  style={{ background: "linear-gradient(135deg,#2e7d32,#43a047)" }}>
                  {summary.average > 0 ? `${summary.average} ★` : "New"}
                </span>
                <span className="text-xs text-gray-500">{summary.total} ratings & reviews</span>
                <a href="#reviews" className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">See all reviews</a>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-3xl font-bold text-gray-900">{formatRupees(product.price)}</span>
                {hasOffer && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      {formatRupees(Math.round(product.price / (1 - product.offer_percent / 100)))}
                    </span>
                    <span className="text-lg font-bold text-green-600">{product.offer_percent}% off</span>
                  </>
                )}
              </div>
              {hasOffer && offerLabel && (
                <div className="inline-flex items-center gap-1.5 mb-2 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#9c27b0)" }}>
                  🏷️ {offerLabel} — Limited Time Deal!
                </div>
              )}
              <p className="text-xs text-gray-400 mb-5">Inclusive of all taxes • Free delivery</p>

              {/* Offers */}
              <div className="rounded-xl p-4 mb-5 space-y-2" style={{ background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "1px solid #bbf7d0" }}>
                <p className="text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">🏷️ Available Offers</p>
                <p className="text-xs text-gray-600">🏦 10% off on HDFC Bank Cards, T&C apply</p>
                <p className="text-xs text-gray-600">📱 5% cashback on UPI payments</p>
                <p className="text-xs text-gray-600">🚚 Free delivery on orders above ₹499</p>
              </div>

              {/* Size Selection */}
              <div className="mb-6">
                <p className="text-sm font-bold text-gray-700 mb-3">
                  Select Size
                  {!selectedSize && <span className="text-red-400 text-xs font-normal ml-2">(required)</span>}
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((size: string) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className="w-12 h-12 rounded-full border-2 text-sm font-bold transition-all duration-200"
                      style={selectedSize === size
                        ? { borderColor: "#2874f0", color: "#2874f0", background: "#e3f2fd", transform: "scale(1.1)" }
                        : { borderColor: "#e0e0e0", color: "#555", background: "#fff" }
                      }
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons — hidden for admin */}
              {!isAdmin && (
              <div className="flex gap-3 mb-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: "#fff4e0", border: "2px solid #fb8c00", color: "#e65100", boxShadow: "0 2px 8px rgba(251,140,0,0.2)" }}
                >
                  <ShoppingCart className="w-5 h-5" />
                  ADD TO CART
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={product.stock <= 0}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm text-white transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.4)" }}
                >
                  <Zap className="w-5 h-5" />
                  BUY NOW
                </button>
              </div>
              )}
              {isAdmin && (
                <div className="flex items-center gap-2 mb-4 px-4 py-3 rounded-xl text-sm font-bold text-orange-700" style={{ background: "#fff7ed", border: "1px solid #fed7aa" }}>
                  🚫 Admin account cannot add to cart or place orders.
                </div>
              )}

              {showSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                  style={{ animation: "fadeIn 0.3s ease" }}>
                  ✅ Added to cart successfully!
                </div>
              )}

              {/* Trust badges */}
              <div className="mt-5 pt-5 border-t grid grid-cols-3 gap-3 text-center">
                {[
                  { icon: "🚚", label: "Free Delivery", color: "#e3f2fd" },
                  { icon: "↩️", label: "7 Day Return",  color: "#f3e5f5" },
                  { icon: "✅", label: "Genuine",       color: "#e8f5e9" },
                ].map((b) => (
                  <div key={b.label} className="rounded-xl py-3 px-1 transition-transform hover:scale-105" style={{ background: b.color }}>
                    <div className="text-xl mb-0.5">{b.icon}</div>
                    <p className="text-xs text-gray-600 font-bold">{b.label}</p>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="mt-5 pt-5 border-t">
                <p className="text-sm font-bold text-gray-700 mb-2">Product Description</p>
                <p className="text-sm text-gray-500 leading-relaxed">{product.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {allProducts.filter((p) => p.category === product.category && p.id !== product.id).length > 0 && (
          <div className="mt-4 bg-white rounded-2xl shadow-sm p-5" style={{ animation: "fadeInUp 0.5s ease 0.1s both" }}>
            <h2 className="text-base font-bold text-gray-800 mb-4">🔁 Similar Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {allProducts
                .filter((p) => p.category === product.category && p.id !== product.id)
                .slice(0, 4)
                .map((p) => {
                  const pHasOffer = (p.offer_percent ?? 0) > 0;
                  return (
                    <Link key={p.id} to={`/products/${p.id}`}
                      className="group block rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                      <div className="bg-gray-50 overflow-hidden relative" style={{ aspectRatio: "1/1" }}>
                        <img src={p.image} alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        {pHasOffer && (
                          <span className="absolute top-2 left-2 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow"
                            style={{ background: "linear-gradient(135deg,#e65100,#fb641b)" }}>
                            {p.offer_percent}% OFF
                          </span>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-semibold text-gray-800 line-clamp-2 mb-1">{p.name}</p>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-gray-900">{formatRupees(p.price)}</span>
                          {pHasOffer && (
                            <span className="text-xs text-green-600 font-bold">{p.offer_percent}% off</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div id="reviews">
          <ReviewsSection productId={id!} user={user} />
        </div>
      </div>
    </div>
  );
}
