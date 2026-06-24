import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/auth-context";
import { User, Lock, Settings, LogOut, ChevronRight } from "lucide-react";

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile, changePassword, logout } = useAuth();
  const [tab, setTab]       = useState<"profile" | "security" | "account">("profile");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError]   = useState("");

  const [profileData, setProfileData] = useState({
    first_name: "", last_name: "", phone: "",
    address: "", city: "", state: "", postal_code: "", country: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user) setProfileData({
      first_name: user.first_name || "", last_name: user.last_name || "",
      phone: user.phone || "", address: user.address || "",
      city: user.city || "", state: user.state || "",
      postal_code: user.postal_code || "", country: user.country || "",
    });
  }, [isAuthenticated, user, navigate]);

  const showMsg = (msg: string, isErr = false) => {
    if (isErr) setError(msg); else setMessage(msg);
    setTimeout(() => { setError(""); setMessage(""); }, 3500);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { await updateProfile(profileData); showMsg("Profile updated successfully! ✅"); }
    catch (err) { showMsg(err instanceof Error ? err.message : "Failed to update", true); }
    finally { setLoading(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) { showMsg("Passwords do not match", true); return; }
    if (passwordData.newPassword.length < 8) { showMsg("Password must be at least 8 characters", true); return; }
    setLoading(true);
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      showMsg("Password changed successfully! ✅");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) { showMsg(err instanceof Error ? err.message : "Failed to change password", true); }
    finally { setLoading(false); }
  };

  if (!isAuthenticated || !user) return null;

  const TABS = [
    { id: "profile",  label: "Profile",  icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "account",  label: "Account",  icon: Settings },
  ] as const;

  const inputCls = "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all";

  return (
    <div className="min-h-screen py-6" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div className="max-w-3xl mx-auto px-4" style={{ animation: "fadeInUp 0.4s ease" }}>

        {/* Profile Header Card */}
        <div className="rounded-2xl overflow-hidden shadow-sm mb-4"
          style={{ background: "linear-gradient(135deg,#1a3a6e 0%,#2874f0 60%,#1565c0 100%)" }}>
          <div className="px-8 py-8 flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-yellow-400 text-blue-900 flex items-center justify-center text-2xl font-black shadow-lg flex-shrink-0">
              {(user.first_name || user.username || "U")[0].toUpperCase()}
            </div>
            <div className="text-white">
              <h1 className="text-xl font-black">{user.first_name ? `${user.first_name} ${user.last_name || ""}` : user.username}</h1>
              <p className="text-blue-200 text-sm">@{user.username}</p>
              <p className="text-blue-300 text-xs mt-0.5">{user.email}</p>
            </div>
            <Link to="/orders" className="ml-auto flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all duration-200 backdrop-blur-sm">
              📦 My Orders <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex border-t border-white/10">
            {TABS.map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); setError(""); setMessage(""); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-bold transition-all duration-200"
                style={tab === t.id
                  ? { background: "rgba(255,255,255,0.15)", color: "#fff", borderBottom: "2px solid #fde047" }
                  : { color: "rgba(255,255,255,0.6)" }}>
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-2xl shadow-sm p-6" style={{ animation: "fadeInUp 0.35s ease" }}>
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              ❌ {error}
            </div>
          )}
          {message && (
            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              {message}
            </div>
          )}

          {/* Profile Tab */}
          {tab === "profile" && (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <p className="text-sm font-black text-gray-700 mb-4">Personal Information</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">First Name</label>
                  <input className={inputCls} name="first_name" value={profileData.first_name}
                    onChange={e => setProfileData(p => ({ ...p, first_name: e.target.value }))} placeholder="Rahul" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Last Name</label>
                  <input className={inputCls} name="last_name" value={profileData.last_name}
                    onChange={e => setProfileData(p => ({ ...p, last_name: e.target.value }))} placeholder="Sharma" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Phone</label>
                <input className={inputCls} type="tel" value={profileData.phone}
                  onChange={e => setProfileData(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Street Address</label>
                <input className={inputCls} value={profileData.address}
                  onChange={e => setProfileData(p => ({ ...p, address: e.target.value }))} placeholder="House No, Street, Area" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">City</label>
                  <input className={inputCls} value={profileData.city}
                    onChange={e => setProfileData(p => ({ ...p, city: e.target.value }))} placeholder="Mumbai" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">State</label>
                  <input className={inputCls} value={profileData.state}
                    onChange={e => setProfileData(p => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">PIN Code</label>
                  <input className={inputCls} value={profileData.postal_code}
                    onChange={e => setProfileData(p => ({ ...p, postal_code: e.target.value }))} placeholder="400001" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Country</label>
                  <input className={inputCls} value={profileData.country}
                    onChange={e => setProfileData(p => ({ ...p, country: e.target.value }))} placeholder="India" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 text-white font-black rounded-xl text-sm transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)", boxShadow: "0 4px 16px rgba(40,116,240,0.3)" }}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}

          {/* Security Tab */}
          {tab === "security" && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <p className="text-sm font-black text-gray-700 mb-4">Change Password</p>
              {[
                { label: "Current Password", key: "currentPassword" },
                { label: "New Password",     key: "newPassword" },
                { label: "Confirm Password", key: "confirmPassword" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{f.label}</label>
                  <input className={inputCls} type="password" required
                    value={(passwordData as any)[f.key]}
                    onChange={e => setPasswordData(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder="••••••••" />
                </div>
              ))}
              <p className="text-xs text-gray-400">Min. 8 characters with uppercase & numbers</p>
              <button type="submit" disabled={loading}
                className="w-full py-3 text-white font-black rounded-xl text-sm transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-60"
                style={{ background: "linear-gradient(135deg,#7c3aed,#5b21b6)", boxShadow: "0 4px 16px rgba(124,58,237,0.3)" }}>
                {loading ? "Updating..." : "Change Password"}
              </button>
            </form>
          )}

          {/* Account Tab */}
          {tab === "account" && (
            <div className="space-y-4">
              <p className="text-sm font-black text-gray-700 mb-4">Account Details</p>
              <div className="rounded-xl p-4 space-y-3" style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                {[
                  { label: "Email",        value: user.email },
                  { label: "Username",     value: `@${user.username}` },
                  { label: "Member Since", value: new Date(user.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) },
                ].map(r => (
                  <div key={r.label} className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">{r.label}</span>
                    <span className="text-gray-800 font-bold">{r.value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => { logout(); navigate("/"); }}
                className="w-full py-3 font-black rounded-xl text-sm transition-all duration-200 hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
                style={{ background: "#fff1f2", color: "#e11d48", border: "2px solid #fecdd3" }}>
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
