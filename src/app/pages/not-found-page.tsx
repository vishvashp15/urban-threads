import { Link, useNavigate } from "react-router";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#f1f3f6" }}>
      <div className="text-center" style={{ animation: "fadeInUp 0.5s ease" }}>

        {/* Animated 404 */}
        <div className="relative mb-6 select-none">
          <p className="font-black text-center leading-none"
            style={{
              fontSize: "clamp(80px, 20vw, 160px)",
              background: "linear-gradient(135deg, #2874f0, #e91e8c, #fb641b)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              animation: "float 3s ease-in-out infinite",
            }}>
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-6xl" style={{ animation: "float 2.5s ease-in-out infinite 0.5s" }}>🔍</span>
          </div>
        </div>

        <h1 className="text-2xl font-black text-gray-800 mb-2">Page Not Found</h1>
        <p className="text-gray-400 text-sm mb-8 max-w-xs mx-auto">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link to="/"
            className="text-white font-black px-6 py-3 rounded-xl text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)", boxShadow: "0 4px 16px rgba(40,116,240,0.3)" }}>
            🏠 Go Home
          </Link>
          <button onClick={() => navigate(-1)}
            className="font-black px-6 py-3 rounded-xl text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: "#fff", color: "#2874f0", border: "2px solid #2874f0" }}>
            ← Go Back
          </button>
          <Link to="/products"
            className="text-white font-black px-6 py-3 rounded-xl text-sm transition-all hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.3)" }}>
            🛍️ Shop Now
          </Link>
        </div>
      </div>
    </div>
  );
}
