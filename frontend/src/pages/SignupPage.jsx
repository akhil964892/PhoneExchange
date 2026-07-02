import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail, Lock, User, Phone, UserPlus,
  Eye, EyeOff, ArrowRight, CheckCircle,
  RefreshCw, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";
const OTP_LENGTH = 6;

// ── OTP digit input ───────────────────────────────────────────────────────────
function OTPInput({ value, onChange, idPrefix }) {
  const digits = (value + "      ").slice(0, OTP_LENGTH).split("");

  const handleKey = (e, idx) => {
    if (e.key === "Backspace") {
      const arr = value.split("");
      if (arr[idx]) {
        arr[idx] = "";
        onChange(arr.join("").trimEnd());
      } else if (idx > 0) {
        arr[idx - 1] = "";
        onChange(arr.join("").trimEnd());
        document.getElementById(`${idPrefix}-${idx - 1}`)?.focus();
      }
      return;
    }
    if (!/^\d$/.test(e.key)) return;
    const arr = value.padEnd(OTP_LENGTH, " ").split("");
    arr[idx] = e.key;
    onChange(arr.join("").trimEnd());
    if (idx < OTP_LENGTH - 1) document.getElementById(`${idPrefix}-${idx + 1}`)?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    onChange(pasted);
    document.getElementById(`${idPrefix}-${Math.min(pasted.length, OTP_LENGTH - 1)}`)?.focus();
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center my-6">
      {digits.map((d, i) => (
        <input
          key={i}
          id={`${idPrefix}-${i}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d.trim()}
          onChange={() => {}}
          onKeyDown={(e) => handleKey(e, i)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`w-11 h-14 text-center text-xl font-bold bg-[#1A1A1A] border rounded-xl text-white outline-none transition-all duration-200 ${
            d.trim() ? "border-[#00E599] bg-[#00E599]/5" : "border-[#27272A] focus:border-[#00E599]/60"
          }`}
        />
      ))}
    </div>
  );
}

// ── Resend timer ──────────────────────────────────────────────────────────────
function ResendTimer({ onResend, loading }) {
  const [secs, setSecs] = useState(30);
  useEffect(() => {
    setSecs(30);
    const id = setInterval(() => setSecs((s) => { if (s <= 1) { clearInterval(id); return 0; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="text-center mt-2">
      {secs > 0 ? (
        <p className="text-sm text-gray-500">Resend OTP in <span className="text-white font-semibold">{secs}s</span></p>
      ) : (
        <button onClick={onResend} disabled={loading}
          className="flex items-center gap-1.5 text-sm text-[#00E599] hover:underline mx-auto disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Resend OTP
        </button>
      )}
    </div>
  );
}

// ── Dev OTP box ───────────────────────────────────────────────────────────────
function DevOTPBox({ otp }) {
  if (!otp) return null;
  return (
    <div className="mt-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-center">
      <p className="text-xs text-yellow-400 font-medium mb-1">⚠️ Dev Mode — OTP (configure email/SMS to hide this)</p>
      <p className="text-2xl font-bold text-yellow-300 tracking-[0.4em]">{otp}</p>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function SignupPage() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const [step, setStep]           = useState(1); // 1=form 2=email otp 3=phone otp
  const [form, setForm]           = useState({ name:"", email:"", phone:"", password:"", confirm:"" });
  const [errors, setErrors]       = useState({});
  const [showPass, setShowPass]   = useState(false);
  const [emailOtp, setEmailOtp]   = useState("");
  const [phoneOtp, setPhoneOtp]   = useState("");
  const [devOtps, setDevOtps]     = useState({ email:"", phone:"" });
  const [loading, setLoading]     = useState(false);
  const [resending, setResending] = useState(false);

  if (user) { navigate(user.role === "admin" ? "/admin" : "/dashboard", { replace:true }); return null; }

  const setF = (k, v) => { setForm((f) => ({...f, [k]:v})); setErrors((e) => ({...e, [k]:""})); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name  = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit mobile";
    if (!form.password)              e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const sendOTPs = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      // Send email OTP first
const eRes  = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ identifier: form.email, purpose: "signup" }),
});
const eData = await eRes.json();
if (!eRes.ok) throw new Error(eData.detail || "Failed to send email OTP");

// Then send phone OTP
const pRes  = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ identifier: form.phone, purpose: "signup" }),
});
const pData = await pRes.json();
if (!pRes.ok) throw new Error(pData.detail || "Failed to send phone OTP");

setDevOtps({ email: eData.dev_otp || "", phone: pData.dev_otp || "" });
if (eData.dev_otp || pData.dev_otp) toast.info("Dev mode — OTPs shown on screen");
else toast.success("OTPs sent to your email and mobile number!");
setStep(2);
    } catch (err) { toast.error(err.message || "Failed to send OTPs"); }
    finally { setLoading(false); }
  };

  const verifyEmail = async () => {
    if (emailOtp.replace(/\s/g,"").length < OTP_LENGTH) { toast.error("Enter the complete 6-digit OTP"); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier:form.email, otp:emailOtp.trim(), purpose:"signup" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Invalid OTP");
      toast.success("Email verified ✓");
      setStep(3);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const verifyPhoneAndCreate = async () => {
    if (phoneOtp.replace(/\s/g,"").length < OTP_LENGTH) { toast.error("Enter the complete 6-digit OTP"); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/signup-verified`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ name:form.name, email:form.email, phone:form.phone, password:form.password, email_otp:emailOtp.trim(), phone_otp:phoneOtp.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Signup failed");
      login(data.user, data.access_token);
      toast.success("Account created! Welcome to PhoneXchange 🎉");
      navigate("/dashboard", { replace:true });
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const resend = async (type) => {
    setResending(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/send-otp`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier: type==="email" ? form.email : form.phone, purpose:"signup" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      if (data.dev_otp) setDevOtps((p) => ({...p, [type]: data.dev_otp}));
      toast.success("OTP resent!");
    } catch (err) { toast.error(err.message || "Failed"); }
    finally { setResending(false); }
  };

  const ib = (f) => `w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors[f]?"border-red-500":"border-[#27272A]"}`;

  const STEPS = ["Your Details", "Verify Email", "Verify Mobile"];

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4 py-16">
      <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.5}} className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#00E599] rounded-2xl mb-4">
            {step === 2 ? <Mail className="w-7 h-7 text-black"/> : step === 3 ? <Phone className="w-7 h-7 text-black"/> : <UserPlus className="w-7 h-7 text-black"/>}
          </div>
          <h1 className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-gray-400 text-sm">Verified accounts only — no fake signups</p>
        </div>

        {/* Step bar */}
        <div className="flex gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <div className={`w-full h-1.5 rounded-full transition-all duration-500 ${i+1<step?"bg-[#00E599]":i+1===step?"bg-[#00E599]/50":"bg-white/10"}`}/>
              <span className={`text-xs ${i+1===step?"text-[#00E599] font-semibold":"text-gray-600"}`}>{label}</span>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">

          {/* Step 1 — Form */}
          {step === 1 && (
            <motion.div key="s1" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8 space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                  <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type="text" value={form.name} onChange={(e)=>setF("name",e.target.value)} placeholder="Your full name" className={ib("name")}/>
                  </div>
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type="email" value={form.email} onChange={(e)=>setF("email",e.target.value)} placeholder="you@example.com" className={ib("email")}/>
                  </div>
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Mobile Number</label>
                  <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type="tel" value={form.phone} onChange={(e)=>setF("phone",e.target.value)} placeholder="10-digit mobile number" className={ib("phone")}/>
                  </div>
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type={showPass?"text":"password"} value={form.password} onChange={(e)=>setF("password",e.target.value)} placeholder="Min 6 characters"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-12 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.password?"border-red-500":"border-[#27272A]"}`}/>
                    <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type={showPass?"text":"password"} value={form.confirm} onChange={(e)=>setF("confirm",e.target.value)} placeholder="Repeat your password"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.confirm?"border-red-500":"border-[#27272A]"}`}/>
                  </div>
                  {errors.confirm && <p className="text-red-400 text-xs mt-1">{errors.confirm}</p>}
                </div>

                <button onClick={sendOTPs} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-2 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><ArrowRight className="w-4 h-4"/> Send Verification OTPs</>}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2 — Email OTP */}
          {step === 2 && (
            <motion.div key="s2" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8">
                <div className="text-center mb-2">
                  <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-7 h-7 text-blue-400"/>
                  </div>
                  <h2 className="text-xl font-bold mb-1">Verify Email</h2>
                  <p className="text-gray-400 text-sm">OTP sent to <span className="text-white font-medium">{form.email}</span></p>
                </div>
                <DevOTPBox otp={devOtps.email}/>
                <OTPInput value={emailOtp} onChange={setEmailOtp} idPrefix="eotp"/>
                <ResendTimer onResend={()=>resend("email")} loading={resending}/>
                <button onClick={verifyEmail} disabled={loading || emailOtp.replace(/\s/g,"").length < OTP_LENGTH}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-5 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><CheckCircle className="w-4 h-4"/> Verify Email</>}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3 — Phone OTP */}
          {step === 3 && (
            <motion.div key="s3" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8">
                <div className="text-center mb-2">
                  <div className="w-14 h-14 bg-[#00E599]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Phone className="w-7 h-7 text-[#00E599]"/>
                  </div>
                  <h2 className="text-xl font-bold mb-1">Verify Mobile</h2>
                  <p className="text-gray-400 text-sm">OTP sent to <span className="text-white font-medium">+91 {form.phone}</span></p>
                </div>
                <DevOTPBox otp={devOtps.phone}/>
                <OTPInput value={phoneOtp} onChange={setPhoneOtp} idPrefix="potp"/>
                <ResendTimer onResend={()=>resend("phone")} loading={resending}/>
                <button onClick={verifyPhoneAndCreate} disabled={loading || phoneOtp.replace(/\s/g,"").length < OTP_LENGTH}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-5 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><ShieldCheck className="w-4 h-4"/> Verify & Create Account</>}
                </button>
                <button onClick={()=>setStep(2)} className="mt-3 w-full text-sm text-gray-500 hover:text-gray-300 py-2 transition-colors">
                  ← Back to email OTP
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[#00E599] hover:underline font-medium">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
