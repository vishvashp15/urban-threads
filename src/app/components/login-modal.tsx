import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ShoppingBag, CheckCircle, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "../context/auth-context";

interface LoginModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  defaultTab?: "login" | "register";
}

function PasswordStrength({ password }: { password: string }) {
  const score = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(password)).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#e5e7eb", "#ef4444", "#f59e0b", "#3b82f6", "#22c55e"];
  if (!password) return null;
  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ background: i <= score ? colors[score] : "#e5e7eb" }} />
        ))}
      </div>
      <p className="text-xs transition-colors duration-200" style={{ color: colors[score] }}>
        {labels[score]}
      </p>
    </div>
  );
}

export function LoginModal({ onClose, onSuccess, defaultTab = "login" }: LoginModalProps) {
  const { login, signup } = useAuth();
  const [tab, setTab]           = useState<"login" | "register">(defaultTab);
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [animDir, setAnimDir]   = useState<"left" | "right">("left");

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [reg, setReg] = useState({ firstName: "", lastName: "", username: "", email: "", password: "", confirm: "" });

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    if (!success) return;
    const t = setInterval(() => setCountdown(c => c - 1), 1000);
    const close = setTimeout(() => { onClose(); if (onSuccess) onSuccess(); }, 3000);
    return () => { clearInterval(t); clearTimeout(close); };
  }, [success]);

  const switchTab = (t: "login" | "register") => {
    setAnimDir(t === "register" ? "right" : "left");
    setTab(t);
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(email, password); setSuccess(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Login failed"); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (reg.password !== reg.confirm) { setError("Passwords do not match"); return; }
    if (reg.password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (!/[A-Z]/.test(reg.password)) { setError("Password must contain at least one uppercase letter"); return; }
    if (!/[0-9]/.test(reg.password)) { setError("Password must contain at least one digit"); return; }
    setLoading(true);
    try { await signup(reg.username, reg.email, reg.password, reg.firstName, reg.lastName); setSuccess(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Registration failed"); }
    finally { setLoading(false); }
  };

  const inputCls = "w-full px-4 py-3 border-2 border-gray-100 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:bg-white bg-gray-50 transition-all duration-200";

  const modal = (
    <>
      <style>{`
        @keyframes overlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes modalPop {
          0%   { opacity: 0; transform: scale(0.8) translateY(40px); }
          65%  { transform: scale(1.02) translateY(-4px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes popIn {
          0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
          65%  { transform: scale(1.2) rotate(8deg); }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes errorShake {
          0%,100% { transform: translateX(0); }
          20%,60% { transform: translateX(-6px); }
          40%,80% { transform: translateX(6px); }
        }
        .btn-shine {
          background-size: 200% auto;
          transition: background-position 0.4s ease, transform 0.15s ease, opacity 0.15s ease;
        }
        .btn-shine:hover { background-position: right center; }
        .btn-shine:active { transform: scale(0.96); }
      `}</style>

      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(10,20,50,0.7)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          zIndex: 999998,
          animation: "overlayIn 0.3s ease",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16,
        }}
      >
        {/* Modal */}
        <div
          onClick={e => e.stopPropagation()}
          style={{
            position: "relative",
            background: "#fff",
            borderRadius: 24,
            width: "100%",
            maxWidth: 440,
            maxHeight: "90vh",
            overflowY: "auto",
            boxShadow: "0 40px 100px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05)",
            animation: "modalPop 0.5s cubic-bezier(0.34,1.2,0.64,1)",
            zIndex: 999999,
          }}
        >
          {/* Success screen */}
          {success ? (
            <div className="p-12 text-center">
              <div className="flex justify-center mb-5">
                <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-500" style={{ animation: "popIn 0.55s cubic-bezier(0.34,1.56,0.64,1)" }} />
                </div>
              </div>
              <h2 className="text-2xl font-black text-gray-800 mb-2">
                {tab === "login" ? "Welcome back! 🎉" : "You're in! 🎉"}
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                {tab === "login" ? "Logged in successfully." : "Your account is ready to use."}
              </p>
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 rounded-full border-[3px] border-blue-100 border-t-blue-600 animate-spin" />
                <span className="text-sm text-gray-400">Closing in {countdown}s...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Top gradient bar */}
              <div className="h-1.5 w-full rounded-t-3xl"
                style={{ background: "linear-gradient(90deg,#2874f0 0%,#e91e8c 50%,#fb641b 100%)" }} />

              {/* Header */}
              <div className="px-6 pt-5 pb-0">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <span className="font-black text-gray-800 text-sm leading-none">
                        Urban <span className="text-blue-600">Threads</span>
                      </span>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {[...Array(5)].map((_, i) => <Sparkles key={i} className="w-2 h-2 text-yellow-400" />)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Tabs */}
                <div className="relative flex rounded-xl overflow-hidden bg-gray-100 p-1 mb-5">
                  <div
                    className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg transition-all duration-300 ease-[cubic-bezier(0.34,1.2,0.64,1)]"
                    style={{
                      background: "linear-gradient(135deg,#2874f0,#1565c0)",
                      boxShadow: "0 2px 12px rgba(40,116,240,0.4)",
                      left: tab === "login" ? 4 : "calc(50%)",
                    }}
                  />
                  {(["login", "register"] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => switchTab(t)}
                      className="relative flex-1 py-2 text-sm font-black transition-colors duration-200 z-10"
                      style={{ color: tab === t ? "#fff" : "#9ca3af" }}
                    >
                      {t === "login" ? "Login" : "Register"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Body */}
              <div className="px-6 pb-6">
                {error && (
                  <div
                    className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-xs mb-4 flex items-center gap-2"
                    style={{ animation: "errorShake 0.4s ease" }}
                  >
                    ❌ {error}
                  </div>
                )}

                {/* LOGIN FORM */}
                {tab === "login" && (
                  <form
                    onSubmit={handleLogin}
                    className="space-y-4"
                    style={{ animation: `${animDir === "left" ? "slideInLeft" : "slideInRight"} 0.3s ease` }}
                  >
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Email</label>
                      <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"} required value={password}
                          onChange={e => setPassword(e.target.value)} placeholder="Enter password"
                          className={`${inputCls} pr-12`}
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors">
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit" disabled={loading}
                      className="btn-shine w-full py-3.5 text-white font-black rounded-xl text-sm disabled:opacity-60"
                      style={{
                        background: "linear-gradient(135deg, #fb641b 0%, #e65100 50%, #fb641b 100%)",
                        boxShadow: "0 4px 20px rgba(251,100,27,0.45)",
                      }}
                    >
                      {loading
                        ? <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Logging in...
                          </span>
                        : "LOGIN →"}
                    </button>
                    <p className="text-center text-xs text-gray-400">
                      No account?{" "}
                      <button type="button" onClick={() => switchTab("register")}
                        className="text-blue-600 font-black hover:underline">Register now</button>
                    </p>
                  </form>
                )}

                {/* REGISTER FORM */}
                {tab === "register" && (
                  <form
                    onSubmit={handleRegister}
                    className="space-y-3"
                    style={{ animation: `${animDir === "right" ? "slideInRight" : "slideInLeft"} 0.3s ease` }}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { key: "firstName", label: "First Name", ph: "Rahul" },
                        { key: "lastName",  label: "Last Name",  ph: "Sharma" },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="block text-xs font-black text-gray-400 mb-1 uppercase tracking-wider">{f.label}</label>
                          <input type="text" value={(reg as any)[f.key]}
                            onChange={e => setReg(r => ({ ...r, [f.key]: e.target.value }))}
                            placeholder={f.ph}
                            className="w-full px-3 py-2.5 border-2 border-gray-100 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-gray-50 focus:bg-white transition-all duration-200" />
                        </div>
                      ))}
                    </div>

                    {[
                      { key: "username", label: "Username *", type: "text",  ph: "rahul_sharma" },
                      { key: "email",    label: "Email *",    type: "email", ph: "you@example.com" },
                    ].map(f => (
                      <div key={f.key}>
                        <label className="block text-xs font-black text-gray-400 mb-1 uppercase tracking-wider">{f.label}</label>
                        <input type={f.type} required value={(reg as any)[f.key]}
                          onChange={e => setReg(r => ({ ...r, [f.key]: e.target.value }))}
                          placeholder={f.ph} className={inputCls} />
                      </div>
                    ))}

                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1 uppercase tracking-wider">Password *</label>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"} required value={reg.password}
                          onChange={e => setReg(r => ({ ...r, password: e.target.value }))}
                          placeholder="Min 8 chars, 1 uppercase, 1 digit"
                          className={`${inputCls} pr-12`}
                        />
                        <button type="button" onClick={() => setShowPass(!showPass)}
                          className="absolute right-3 top-3.5 text-gray-400 hover:text-blue-600 transition-colors">
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <PasswordStrength password={reg.password} />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1 uppercase tracking-wider">Confirm Password *</label>
                      <input
                        type="password" required value={reg.confirm}
                        onChange={e => setReg(r => ({ ...r, confirm: e.target.value }))}
                        placeholder="Re-enter password"
                        className={`${inputCls} ${reg.confirm && reg.confirm !== reg.password ? "border-red-300 focus:border-red-400" : reg.confirm && reg.confirm === reg.password ? "border-green-300 focus:border-green-400" : ""}`}
                      />
                      {reg.confirm && (
                        <p className={`text-xs mt-1 ${reg.confirm === reg.password ? "text-green-500" : "text-red-500"}`}>
                          {reg.confirm === reg.password ? "✓ Passwords match" : "✗ Passwords don't match"}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit" disabled={loading}
                      className="btn-shine w-full py-3.5 text-white font-black rounded-xl text-sm disabled:opacity-60"
                      style={{
                        background: "linear-gradient(135deg, #2874f0 0%, #1565c0 50%, #2874f0 100%)",
                        boxShadow: "0 4px 20px rgba(40,116,240,0.45)",
                      }}
                    >
                      {loading
                        ? <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Creating account...
                          </span>
                        : "CREATE ACCOUNT →"}
                    </button>
                    <p className="text-center text-xs text-gray-400">
                      Have account?{" "}
                      <button type="button" onClick={() => switchTab("login")}
                        className="text-blue-600 font-black hover:underline">Login</button>
                    </p>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );

  return createPortal(modal, document.body);
}
