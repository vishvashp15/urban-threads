import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setSuccess(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setLoading(false); }
  };

  const inputCls = "w-full px-4 py-3 border-2 border-gray-100 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-gray-50 focus:bg-white transition-all duration-200";

  return (
    <div className="min-h-screen py-8" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div className="max-w-5xl mx-auto px-4">

        {/* Header */}
        <div className="text-center mb-8" style={{ animation: "fadeInUp 0.4s ease" }}>
          <h1 className="text-3xl font-black text-gray-800 mb-2">Contact Us</h1>
          <p className="text-gray-500 text-sm">We'd love to hear from you. Send us a message!</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {/* Info Cards */}
          <div className="space-y-4" style={{ animation: "fadeInUp 0.4s ease 0.1s both" }}>
            {[
              { icon: <Mail className="w-5 h-5" />, title: "Email Us", value: "support@urbanthreads.in", color: "#2874f0", bg: "#e3f2fd" },
              { icon: <Phone className="w-5 h-5" />, title: "Call Us", value: "+91 98765 43210", color: "#15803d", bg: "#dcfce7" },
              { icon: <MapPin className="w-5 h-5" />, title: "Visit Us", value: "Mumbai, Maharashtra, India", color: "#e65100", bg: "#fff3e0" },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl p-5 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: item.bg, color: item.color }}>
                  {item.icon}
                </div>
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-0.5">{item.title}</p>
                  <p className="text-sm font-semibold text-gray-800">{item.value}</p>
                </div>
              </div>
            ))}

            {/* FAQ */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-3">Quick Help</p>
              {[
                { q: "Track my order?", a: "Go to My Orders page" },
                { q: "Return policy?", a: "7-day easy returns" },
                { q: "Delivery time?", a: "3-7 business days" },
              ].map((faq) => (
                <div key={faq.q} className="mb-3 pb-3 border-b border-gray-100 last:border-0 last:mb-0 last:pb-0">
                  <p className="text-xs font-bold text-gray-700">{faq.q}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-2" style={{ animation: "fadeInUp 0.4s ease 0.2s both" }}>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="h-1.5" style={{ background: "linear-gradient(90deg,#2874f0,#e91e8c,#fb641b)" }} />
              <div className="p-6">
                <h2 className="text-lg font-black text-gray-800 mb-5">Send a Message</h2>

                {success ? (
                  <div className="text-center py-10">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" style={{ animation: "fadeInUp 0.4s ease" }} />
                    <h3 className="text-xl font-black text-gray-800 mb-2">Message Sent! 🎉</h3>
                    <p className="text-gray-400 text-sm mb-5">We'll get back to you within 24 hours.</p>
                    <button onClick={() => setSuccess(false)}
                      className="text-white font-black px-6 py-2.5 rounded-xl text-sm hover:opacity-90 transition-all"
                      style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>
                      Send Another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Your Name *</label>
                        <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder="Rahul Sharma" className={inputCls} />
                      </div>
                      <div>
                        <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Email *</label>
                        <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          placeholder="you@example.com" className={inputCls} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Subject *</label>
                      <input type="text" required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                        placeholder="e.g. Order issue, Return request..." className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-400 mb-1.5 uppercase tracking-wider">Message *</label>
                      <textarea required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        placeholder="Describe your issue or question in detail..."
                        className={inputCls + " resize-none"} />
                    </div>

                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-xs">❌ {error}</div>
                    )}

                    <button type="submit" disabled={loading}
                      className="w-full flex items-center justify-center gap-2 py-3.5 text-white font-black rounded-xl text-sm disabled:opacity-60 transition-all hover:opacity-90 active:scale-95"
                      style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)", boxShadow: "0 4px 20px rgba(40,116,240,0.4)" }}>
                      {loading
                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending...</>
                        : <><Send className="w-4 h-4" />SEND MESSAGE</>}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
