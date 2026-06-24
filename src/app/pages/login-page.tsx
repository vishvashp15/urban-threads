import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/auth-context";
import { Sparkles } from "lucide-react";

const API = "http://localhost:5000/api/auth";

export function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const from = (location.state as any)?.from || "/";
  if (isAuthenticated) { navigate(from, { replace: true }); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await login(email, password);
      if (email.toLowerCase() === "admin@gmail.com") navigate("/admin");
      else navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Check your credentials.");
    } finally { setLoading(false); }
  };

  const inputCls = (name: string) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm outline-none transition-all duration-200 ${
      focused === name ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200"
    }`;

  return (
    <div className="min-h-screen flex" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Left Panel */}
      <div className="hidden md:flex flex-col justify-between w-2/5 p-12 text-white relative overflow-hidden"
        style={{ background: "linear-gradient(160deg,#1a3a6e 0%,#2874f0 60%,#1565c0 100%)" }}>
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-10" style={{ background: "#fff" }} />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-10" style={{ background: "#fde047" }} />

        <Link to="/" className="relative z-10">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black">Urban</span>
            <span className="text-2xl font-black text-yellow-300"> Threads</span>
            <Sparkles className="w-4 h-4 text-yellow-300 mb-1 ml-1" />
          </div>
          <p className="text-blue-200 text-xs italic mt-0.5">Style · Quality · Value</p>
        </Link>

        <div className="relative z-10">
          <h2 className="text-4xl font-black leading-tight mb-4">
            Login &<br />get access to<br />the best deals
          </h2>
          <p className="text-blue-200 text-sm leading-relaxed">
            Shop shoes, clothes & more at unbeatable prices with exclusive member offers.
          </p>
        </div>

        <div className="relative z-10 space-y-2.5">
          {["🚚 Free delivery above ₹499", "↩️ Easy 7-day returns", "🔒 Secure payments", "⭐ Exclusive member deals"].map(t => (
            <p key={t} className="text-sm text-blue-100">{t}</p>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm w-full max-w-sm p-8" style={{ animation: "fadeInUp 0.4s ease" }}>

          <div className="md:hidden mb-5 text-center">
            <Link to="/">
              <span className="text-xl font-black text-gray-800">Urban <span className="text-blue-600">Threads</span></span>
            </Link>
          </div>

          <h2 className="text-xl font-black text-gray-800 mb-0.5">Welcome back!</h2>
          <p className="text-sm text-gray-400 mb-5">
            New here?{" "}
            <Link to="/signup" className="text-blue-600 font-bold hover:underline">Create an account</Link>
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4 flex items-center gap-2">
              ❌ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Email Address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" className={inputCls("email")}
                onFocus={() => setFocused("email")} onBlur={() => setFocused("")} />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} required value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                  className={`${inputCls("password")} pr-16`}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused("")} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 font-bold hover:underline">
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 text-white font-black rounded-xl text-sm transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-60 mt-1"
              style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.35)" }}>
              {loading ? "Logging in..." : "LOGIN →"}
            </button>
          </form>

          {/* Forgot Password Link */}
          <p className="text-xs text-center mt-3">
            <button type="button" onClick={() => { setShowForgot(true); setForgotMsg(""); }}
              className="text-blue-600 font-bold hover:underline">
              Forgot Password?
            </button>
          </p>

          {/* Forgot Password Modal */}
          {showForgot && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl shadow-lg p-7 w-full max-w-sm mx-4">
                <h3 className="text-lg font-black text-gray-800 mb-1">Reset Password</h3>
                <p className="text-sm text-gray-400 mb-4">Enter your email to receive a reset link.</p>
                {forgotMsg && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-xl text-sm mb-3">
                    ✅ {forgotMsg}
                  </div>
                )}
                <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 mb-3" />
                <div className="flex gap-2">
                  <button onClick={async () => {
                    if (!forgotEmail) return;
                    setForgotLoading(true);
                    try {
                      const res = await fetch(`${API}/forgot-password`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: forgotEmail }),
                      });
                      const data = await res.json();
                      setForgotMsg(data.message || "Reset link sent!");
                    } catch { setForgotMsg("Something went wrong."); }
                    finally { setForgotLoading(false); }
                  }}
                    disabled={forgotLoading}
                    className="flex-1 py-2.5 text-white font-black rounded-xl text-sm disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>
                    {forgotLoading ? "Sending..." : "Send Reset Link"}
                  </button>
                  <button onClick={() => { setShowForgot(false); setForgotEmail(""); setForgotMsg(""); }}
                    className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-gray-400 mt-4 text-center">
            By continuing, you agree to Urban Threads'{" "}
            <span className="text-blue-600 cursor-pointer hover:underline">Terms of Use</span> &{" "}
            <span className="text-blue-600 cursor-pointer hover:underline">Privacy Policy</span>
          </p>

          <div className="mt-5 pt-5 border-t text-center">
            <Link to="/signup"
              className="block w-full py-3 font-black rounded-xl text-sm transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ border: "2px solid #2874f0", color: "#2874f0" }}>
              CREATE NEW ACCOUNT
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
