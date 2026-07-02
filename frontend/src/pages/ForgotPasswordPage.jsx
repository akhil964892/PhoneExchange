import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail, Phone, Lock, Eye, EyeOff,
  ArrowRight, CheckCircle, RefreshCw,
  ShieldCheck, KeyRound,
} from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";
const OTP_LENGTH  = 6;

function OTPInput({ value, onChange, idPrefix }) {
  const digits = (value + "      ").slice(0, OTP_LENGTH).split("");

  const handleKey = (e, idx) => {
    if (e.key === "Backspace") {
      const arr = value.split("");
      if (arr[idx]) { arr[idx] = ""; onChange(arr.join("").trimEnd()); }
      else if (idx > 0) {
        arr[idx - 1] = ""; onChange(arr.join("").trimEnd());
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
    const p = e.clipboardData.getData("text").replace(/\D/g,"").slice(0, OTP_LENGTH);
    onChange(p);
    document.getElementById(`${idPrefix}-${Math.min(p.length, OTP_LENGTH-1)}`)?.focus();
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center my-6">
      {digits.map((d, i) => (
        <input key={i} id={`${idPrefix}-${i}`} type="text" inputMode="numeric" maxLength={1}
          value={d.trim()} onChange={()=>{}} onKeyDown={(e)=>handleKey(e,i)}
          onPaste={handlePaste} onFocus={(e)=>e.target.select()}
          className={`w-11 h-14 text-center text-xl font-bold bg-[#1A1A1A] border rounded-xl text-white outline-none transition-all duration-200 ${
            d.trim() ? "border-[#00E599] bg-[#00E599]/5" : "border-[#27272A] focus:border-[#00E599]/60"
          }`}
        />
      ))}
    </div>
  );
}

function ResendTimer({ onResend, loading }) {
  const [secs, setSecs] = useState(30);
  useState(() => {
    setSecs(30);
    const id = setInterval(() => setSecs((s) => { if (s<=1){clearInterval(id);return 0;} return s-1; }), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-center mt-2">
      {secs > 0
        ? <p className="text-sm text-gray-500">Resend OTP in <span className="text-white font-semibold">{secs}s</span></p>
        : <button onClick={onResend} disabled={loading} className="flex items-center gap-1.5 text-sm text-[#00E599] hover:underline mx-auto disabled:opacity-50">
            <RefreshCw className={`w-3.5 h-3.5 ${loading?"animate-spin":""}`}/> Resend OTP
          </button>
      }
    </div>
  );
}

function DevOTPBox({ otp }) {
  if (!otp) return null;
  return (
    <div className="mt-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-center">
      <p className="text-xs text-yellow-400 font-medium mb-1">⚠️ Dev Mode — OTP</p>
      <p className="text-2xl font-bold text-yellow-300 tracking-[0.4em]">{otp}</p>
    </div>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;
  let s = 0;
  if (password.length >= 6)  s++;
  if (password.length >= 10) s++;
  if (/[A-Z]/.test(password)) s++;
  if (/[0-9]/.test(password)) s++;
  if (/[^A-Za-z0-9]/.test(password)) s++;
  const labels = ["","Weak","Fair","Good","Strong","Very Strong"];
  const colors = ["","bg-red-500","bg-orange-400","bg-yellow-400","bg-[#00E599]","bg-[#00E599]"];
  const tc     = ["","text-red-400","text-orange-400","text-yellow-400","text-[#00E599]","text-[#00E599]"];
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1,2,3,4,5].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i<=s?colors[s]:"bg-white/10"}`}/>
        ))}
      </div>
      <p className={`text-xs ${tc[s]}`}>{labels[s]}</p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep]             = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [idType, setIdType]         = useState("email");
  const [idError, setIdError]       = useState("");
  const [otp, setOtp]               = useState("");
  const [devOtp, setDevOtp]         = useState("");
  const [newPass, setNewPass]       = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passErrors, setPassErrors] = useState({});
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [resending, setResending]   = useState(false);

  const isEmail = (v) => /\S+@\S+\.\S+/.test(v);
  const isPhone = (v) => /^[6-9]\d{9}$/.test(v);

  const handleSendOTP = async () => {
    const val = identifier.trim();
    if (!val) { setIdError("Enter your email or mobile number"); return; }
    if (!isEmail(val) && !isPhone(val)) { setIdError("Enter a valid email or 10-digit mobile number"); return; }
    setIdError(""); setIdType(isEmail(val) ? "email" : "phone");
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/forgot-password`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier: val }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to send OTP");
      if (data.dev_otp) { setDevOtp(data.dev_otp); toast.info("Dev mode — OTP shown on screen"); }
      else toast.success(`OTP sent to your ${isEmail(val) ? "email" : "mobile number"}`);
      setStep(2);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleVerifyOTP = async () => {
    if (otp.replace(/\s/g,"").length < OTP_LENGTH) { toast.error("Enter the complete 6-digit OTP"); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier: identifier.trim(), otp: otp.trim(), purpose:"reset" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Invalid OTP");
      toast.success("OTP verified ✓"); setStep(3);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/forgot-password`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier: identifier.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      if (data.dev_otp) setDevOtp(data.dev_otp);
      toast.success("OTP resent!");
    } catch (err) { toast.error(err.message || "Failed"); }
    finally { setResending(false); }
  };

  const handleReset = async () => {
    const errs = {};
    if (!newPass)               errs.newPass     = "Password is required";
    else if (newPass.length < 6) errs.newPass    = "Minimum 6 characters";
    if (confirmPass !== newPass) errs.confirmPass = "Passwords do not match";
    setPassErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/auth/reset-password`, { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ identifier: identifier.trim(), otp: otp.trim(), new_password: newPass }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Reset failed");
      setStep(4);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const STEPS = ["Enter ID", "Verify OTP", "New Password"];

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4 py-16">
      <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:0.5}} className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#00E599] rounded-2xl mb-4">
            {step === 4 ? <CheckCircle className="w-7 h-7 text-black"/> : <KeyRound className="w-7 h-7 text-black"/>}
          </div>
          <h1 className="text-3xl font-bold mb-2">{step===4 ? "Password Reset!" : "Forgot Password"}</h1>
          <p className="text-gray-400 text-sm">
            {step===1 && "Enter your email or mobile to receive an OTP"}
            {step===2 && "Enter the OTP we sent you"}
            {step===3 && "Choose a new strong password"}
            {step===4 && "Your password has been updated successfully"}
          </p>
        </div>

        {/* Step bar */}
        {step < 4 && (
          <div className="flex gap-2 mb-8">
            {STEPS.map((label, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <div className={`w-full h-1.5 rounded-full transition-all duration-500 ${i+1<step?"bg-[#00E599]":i+1===step?"bg-[#00E599]/50":"bg-white/10"}`}/>
                <span className={`text-xs ${i+1===step?"text-[#00E599] font-semibold":"text-gray-600"}`}>{label}</span>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* Step 1 */}
          {step === 1 && (
            <motion.div key="fp1" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8">
                <p className="text-sm text-gray-400 mb-5 leading-relaxed">
                  Enter your registered <span className="text-white">email address</span> or{" "}
                  <span className="text-white">mobile number</span>. We'll send a one-time password to verify it's you.
                </p>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email or Mobile Number</label>
                  <div className="relative">
                    {identifier && isEmail(identifier)
                      ? <Mail  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                      : <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>}
                    <input type="text" value={identifier}
                      onChange={(e) => { setIdentifier(e.target.value); setIdError(""); }}
                      onKeyDown={(e) => e.key==="Enter" && handleSendOTP()}
                      placeholder="you@example.com  or  9876543210"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${idError?"border-red-500":"border-[#27272A]"}`}/>
                  </div>
                  {idError && <p className="text-red-400 text-xs mt-1">{idError}</p>}
                </div>
                <button onClick={handleSendOTP} disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-6 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><ArrowRight className="w-4 h-4"/> Send OTP</>}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <motion.div key="fp2" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8">
                <div className="text-center mb-2">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${idType==="email"?"bg-blue-500/10":"bg-[#00E599]/10"}`}>
                    {idType==="email" ? <Mail className="w-7 h-7 text-blue-400"/> : <Phone className="w-7 h-7 text-[#00E599]"/>}
                  </div>
                  <h2 className="text-xl font-bold mb-1">Enter OTP</h2>
                  <p className="text-gray-400 text-sm">
                    Sent to <span className="text-white font-medium">
                      {idType==="phone" ? `+91 ${identifier.trim()}` : identifier.trim()}
                    </span>
                  </p>
                </div>
                <DevOTPBox otp={devOtp}/>
                <OTPInput value={otp} onChange={setOtp} idPrefix="fpotp"/>
                <ResendTimer onResend={handleResend} loading={resending}/>
                <button onClick={handleVerifyOTP} disabled={loading || otp.replace(/\s/g,"").length < OTP_LENGTH}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 mt-5 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><ShieldCheck className="w-4 h-4"/> Verify OTP</>}
                </button>
                <button onClick={()=>{setStep(1);setOtp("");setDevOtp("");}} className="mt-3 w-full text-sm text-gray-500 hover:text-gray-300 py-2 transition-colors">
                  ← Change email / mobile
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <motion.div key="fp3" initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.25}}>
              <div className="glass-card p-8 space-y-5">
                <div className="text-center">
                  <div className="w-14 h-14 bg-[#00E599]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-7 h-7 text-[#00E599]"/>
                  </div>
                  <h2 className="text-xl font-bold mb-1">Set New Password</h2>
                  <p className="text-gray-400 text-sm">Choose something strong and memorable</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type={showPass?"text":"password"} value={newPass}
                      onChange={(e)=>{setNewPass(e.target.value);setPassErrors((p)=>({...p,newPass:""}));}}
                      placeholder="Min 6 characters"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-12 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${passErrors.newPass?"border-red-500":"border-[#27272A]"}`}/>
                    <button type="button" onClick={()=>setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                    </button>
                  </div>
                  {passErrors.newPass && <p className="text-red-400 text-xs mt-1">{passErrors.newPass}</p>}
                  <PasswordStrength password={newPass}/>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                    <input type={showPass?"text":"password"} value={confirmPass}
                      onChange={(e)=>{setConfirmPass(e.target.value);setPassErrors((p)=>({...p,confirmPass:""}));}}
                      placeholder="Repeat new password"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${passErrors.confirmPass?"border-red-500":"border-[#27272A]"}`}/>
                  </div>
                  {passErrors.confirmPass && <p className="text-red-400 text-xs mt-1">{passErrors.confirmPass}</p>}
                  {confirmPass && confirmPass===newPass && (
                    <p className="text-[#00E599] text-xs mt-1 flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Passwords match</p>
                  )}
                </div>

                <button onClick={handleReset} disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"/>
                           : <><KeyRound className="w-4 h-4"/> Reset Password</>}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 4 — Success */}
          {step === 4 && (
            <motion.div key="fp4" initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{duration:0.3}}>
              <div className="glass-card p-10 text-center" style={{borderColor:"rgba(0,229,153,0.25)"}}>
                <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:"spring",stiffness:200,damping:15,delay:0.1}}
                  className="w-20 h-20 bg-[#00E599] rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-black"/>
                </motion.div>
                <h2 className="text-2xl font-bold mb-2">Password Updated!</h2>
                <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                  Your password has been reset successfully.<br/>You can now sign in with your new password.
                </p>
                <button onClick={()=>navigate("/login")} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
                  <ArrowRight className="w-4 h-4"/> Go to Login
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {step < 4 && (
          <p className="text-center text-sm text-gray-500 mt-6">
            Remember your password?{" "}
            <Link to="/login" className="text-[#00E599] hover:underline font-medium">Sign in</Link>
          </p>
        )}
      </motion.div>
    </div>
  );
}
