import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/auth-context";
import { Sparkles } from "lucide-react";

export function SignupPage() {
  const navigate = useNavigate();
  const { signup, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    username: "", email: "", password: "", confirmPassword: "",
    firstName: "", lastName: "", mobile: "",
  });
  const [showPass, setShowPass]   = useState(false);
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [focused, setFocused]     = useState("");

  if (isAuthenticated) { navigate("/"); return null; }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (!formData.username || !formData.email || !formData.password) {
      setError("Username, email and password are required."); return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match."); return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters."); return;
    }
    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      setError("Mobile number must be exactly 10 digits."); return;
    }
    setLoading(true);
    try {
      await signup(formData.username, formData.email, formData.password, formData.firstName, formData.lastName, formData.mobile);
      navigate("/");
    } catch (err) { setError(err instanceof Error ? err.message : "Signup failed."); }
    finally { setLoading(false); }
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
        {/* Decorative circles */}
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
            Looks like<br />you're new<br />here! 👋
          </h2>
          <p className="text-blue-200 text-sm leading-relaxed">
            Sign up to get exclusive deals, track your orders and enjoy a personalised shopping experience.
          </p>
        </div>

        <div className="relative z-10 space-y-2.5">
          {["🎁 Welcome discount on first order", "🚚 Free delivery above ₹499", "↩️ Easy 7-day returns", "🔒 100% Secure Payments"].map(t => (
            <p key={t} className="text-sm text-blue-100 flex items-center gap-2">{t}</p>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm w-full max-w-sm p-8" style={{ animation: "fadeInUp 0.4s ease" }}>

          {/* Mobile logo */}
          <div className="md:hidden mb-5 text-center">
            <Link to="/">
              <span className="text-xl font-black text-gray-800">Urban <span className="text-blue-600">Threads</span></span>
            </Link>
          </div>

          <h2 className="text-xl font-black text-gray-800 mb-0.5">Create Account</h2>
          <p className="text-sm text-gray-400 mb-5">
            Already have one?{" "}
            <Link to="/login" className="text-blue-600 font-bold hover:underline">Login</Link>
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-4 flex items-center gap-2">
              ❌ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {[{ name: "firstName", label: "First Name", ph: "Rahul" }, { name: "lastName", label: "Last Name", ph: "Sharma" }].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{f.label}</label>
                  <input name={f.name} type="text" value={(formData as any)[f.name]} onChange={handleChange}
                    placeholder={f.ph} className={inputCls(f.name)}
                    onFocus={() => setFocused(f.name)} onBlur={() => setFocused("")} />
                </div>
              ))}
            </div>

            {[
              { name: "username", label: "Username *",       type: "text",  ph: "rahul_sharma" },
              { name: "email",    label: "Email Address *",  type: "email", ph: "you@example.com" },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-bold text-gray-500 mb-1">{f.label}</label>
                <input name={f.name} type={f.type} required value={(formData as any)[f.name]} onChange={handleChange}
                  placeholder={f.ph} className={inputCls(f.name)}
                  onFocus={() => setFocused(f.name)} onBlur={() => setFocused("")} />
              </div>
            ))}

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Mobile Number *</label>
              <input name="mobile" type="tel" required value={formData.mobile} onChange={e => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setFormData(p => ({ ...p, mobile: val }));
                }}
                placeholder="10-digit mobile number"
                className={`${inputCls("mobile")} ${formData.mobile.length > 0 && formData.mobile.length !== 10 ? "border-red-400 ring-2 ring-red-100" : ""}`}
                onFocus={() => setFocused("mobile")} onBlur={() => setFocused("")} />
              {formData.mobile.length > 0 && formData.mobile.length !== 10 && (
                <p className="text-xs text-red-500 mt-1">Must be exactly 10 digits ({formData.mobile.length}/10)</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Password *</label>
              <div className="relative">
                <input name="password" type={showPass ? "text" : "password"} required
                  value={formData.password} onChange={handleChange} placeholder="Min. 8 characters"
                  className={`${inputCls("password")} pr-16`}
                  onFocus={() => setFocused("password")} onBlur={() => setFocused("")} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 font-bold hover:underline">
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Confirm Password *</label>
              <input name="confirmPassword" type="password" required
                value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter password"
                className={inputCls("confirmPassword")}
                onFocus={() => setFocused("confirmPassword")} onBlur={() => setFocused("")} />
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 text-white font-black rounded-xl text-sm transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-60 mt-1"
              style={{ background: "linear-gradient(135deg,#fb641b,#e65100)", boxShadow: "0 4px 16px rgba(251,100,27,0.35)" }}>
              {loading ? "Creating Account..." : "CREATE ACCOUNT →"}
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-4 text-center">
            By signing up, you agree to our{" "}
            <span className="text-blue-600 cursor-pointer hover:underline">Terms</span> &{" "}
            <span className="text-blue-600 cursor-pointer hover:underline">Privacy Policy</span>
          </p>
        </div>
      </div>
    </div>
  );
}
