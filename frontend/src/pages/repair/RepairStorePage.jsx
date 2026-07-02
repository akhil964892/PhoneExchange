import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Phone, Clock, CheckCircle, Navigation, MessageCircle } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

const HOURS = [
  { day: "Monday – Saturday", time: "10:00 AM – 8:00 PM" },
  { day: "Sunday",            time: "11:00 AM – 6:00 PM" },
];

export default function RepairStorePage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { token, user } = useAuth();
  const state     = location.state || {};

  const [form, setForm]       = useState({
    name:    user?.name  || "",
    phone:   user?.phone || "",
    remarks: "",
  });
  const [errors, setErrors]   = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())  errs.name  = "Name is required";
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone))
      errs.phone = "Enter a valid mobile number";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const issuesText = (state.issues || []).map((i) => i.name).join(", ");
    setSubmitting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/submit-lead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name:          form.name,
          phone:         form.phone,
          area:          "Store Walk-In",
          address:       "A.G Colony, Patna Store",
          preferred_time: "Walk-In",
          phone_model:   `${state.brandName || ""} ${state.modelName || ""}`.trim(),
          offered_price: state.totalCost || null,
          remarks:       `Walk-in. Issues: ${issuesText}. ${form.remarks}`.trim(),
          lead_type:     "repair",
        }),
      });
      if (!res.ok) throw new Error("failed");
      toast.success("We'll be ready when you arrive! See you at the store.");
      navigate("/dashboard", { replace: true });
    } catch {
      toast.error("Submission failed. You can just walk in anytime!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-2xl mx-auto px-4">
        <RepairHeader step={5} />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Visit Our <span className="text-gradient">Store</span>
          </h1>
          <p className="text-gray-400 mb-8">Walk in anytime — or let us know you're coming so we can prepare.</p>

          {/* Store Card */}
          <div className="glass-card p-6 mb-5">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 bg-[#00E599]/10 rounded-xl flex items-center justify-center text-[#00E599] flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">PhoneXchange — Patna Store</h3>
                <p className="text-gray-400 text-sm">A.G Colony, Patna, Bihar – 800025</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 mb-5">
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-[#00E599] flex-shrink-0" />
                <div>{HOURS.map((h, i) => <p key={i} className="text-gray-300"><span className="text-gray-400">{h.day}:</span> {h.time}</p>)}</div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-[#00E599] flex-shrink-0" />
                <a href="tel:+919430203515" className="text-gray-300 hover:text-white transition-colors">+91 94302-03515</a>
              </div>
            </div>
            <div className="flex gap-3">
              <a href="https://maps.app.goo.gl/V2d3FBUpEswKxdHX6" target="_blank" rel="noopener noreferrer"
                className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm py-3">
                <Navigation className="w-4 h-4" /> Get Directions
              </a>
              <a href="https://wa.me/919430203515" target="_blank" rel="noopener noreferrer"
                className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-3">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>

          {/* What to expect */}
          <div className="glass-card p-5 mb-6">
            <h4 className="font-semibold mb-4 text-sm text-gray-300">What To Expect</h4>
            <div className="space-y-3">
              {["Get a quick diagnosis — usually 10–15 mins","Confirm repair cost before we start","Most repairs done within 1–2 hours","Take your phone home the same day"].map((s, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="w-5 h-5 bg-[#00E599] rounded-full flex items-center justify-center text-black font-bold text-xs flex-shrink-0 mt-0.5">{i+1}</div>
                  <p className="text-gray-300">{s}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pre-registration form */}
          <div className="glass-card p-6">
            <h4 className="font-semibold mb-1">Let Us Know You're Coming</h4>
            <p className="text-sm text-gray-400 mb-5">Optional — we'll prepare your repair in advance.</p>
            <div className="space-y-4">
              <div>
                <input type="text" placeholder="Your name" value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={`w-full bg-[#1A1A1A] border rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.name ? "border-red-500" : "border-[#27272A]"}`} />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <input type="tel" placeholder="Mobile number" value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  className={`w-full bg-[#1A1A1A] border rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.phone ? "border-red-500" : "border-[#27272A]"}`} />
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
              </div>
              <textarea placeholder="Anything to mention? (optional)" value={form.remarks}
                onChange={(e) => set("remarks", e.target.value)} rows={2}
                className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors resize-none" />
              <button onClick={handleSubmit} disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-60">
                {submitting
                  ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  : <><CheckCircle className="w-5 h-5" /> Notify Store — I'm Coming</>}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
