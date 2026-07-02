import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, User, Phone, MapPin, FileText, ChevronDown } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";
import { toast } from "sonner";

const INDIA_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Andaman and Nicobar Islands","Chandigarh","Delhi","Jammu and Kashmir",
  "Ladakh","Lakshadweep","Puducherry",
];

const CITIES_BY_STATE = {
  "Bihar":["Patna","Gaya","Bhagalpur","Muzaffarpur","Purnia","Darbhanga","Bihar Sharif","Arrah","Begusarai","Katihar","Munger","Chhapra","Hajipur","Sitamarhi","Siwan","Motihari","Samastipur","Nawada","Madhubani"],
  "Delhi":["New Delhi","Dwarka","Rohini","Janakpuri","Lajpat Nagar","Saket","Karol Bagh","Connaught Place","Shahdara"],
  "Maharashtra":["Mumbai","Pune","Nagpur","Nashik","Aurangabad","Solapur","Thane","Navi Mumbai","Amravati"],
  "Karnataka":["Bengaluru","Mysuru","Mangaluru","Hubballi","Belagavi","Tumakuru","Kalaburagi","Shivamogga"],
  "Tamil Nadu":["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Tiruppur","Vellore","Erode"],
  "Uttar Pradesh":["Lucknow","Kanpur","Agra","Varanasi","Prayagraj","Meerut","Noida","Ghaziabad","Bareilly","Aligarh"],
  "West Bengal":["Kolkata","Asansol","Siliguri","Durgapur","Bardhaman","Malda"],
  "Rajasthan":["Jaipur","Jodhpur","Udaipur","Kota","Bikaner","Ajmer","Bhilwara"],
  "Gujarat":["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Gandhinagar"],
  "Madhya Pradesh":["Bhopal","Indore","Jabalpur","Gwalior","Ujjain","Sagar"],
  "Andhra Pradesh":["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Tirupati"],
  "Telangana":["Hyderabad","Warangal","Nizamabad","Karimnagar","Khammam"],
  "Kerala":["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Palakkad"],
  "Punjab":["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali"],
  "Haryana":["Faridabad","Gurugram","Panipat","Ambala","Rohtak","Hisar","Karnal"],
};

const PATNA_AREAS = [
  { area:"A.G Colony",       pincode:"800025" },
  { area:"Boring Road",      pincode:"800001" },
  { area:"Rajendra Nagar",   pincode:"800016" },
  { area:"Kankarbagh",       pincode:"800020" },
  { area:"Fraser Road",      pincode:"800001" },
  { area:"Patliputra",       pincode:"800013" },
  { area:"Bailey Road",      pincode:"800023" },
  { area:"Gandhi Maidan",    pincode:"800001" },
  { area:"Danapur",          pincode:"801503" },
  { area:"Phulwari Sharif",  pincode:"801505" },
  { area:"Kurji",            pincode:"800010" },
  { area:"Rukanpura",        pincode:"800014" },
  { area:"Anisabad",         pincode:"800002" },
  { area:"Mahendru",         pincode:"800006" },
  { area:"Khajpura",         pincode:"800014" },
  { area:"Saguna More",      pincode:"800028" },
  { area:"Sheikhpura",       pincode:"800014" },
  { area:"Exhibition Road",  pincode:"800001" },
  { area:"Dak Bungalow",     pincode:"800001" },
  { area:"Sadaquat Ashram",  pincode:"800010" },
];

function Dropdown({ label, value, onChange, options, placeholder, error, required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 z-10 pointer-events-none" />
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-10 py-3 outline-none focus:border-[#00E599] transition-colors appearance-none ${error ? "border-red-500" : "border-[#27272A]"} ${!value ? "text-gray-500" : "text-white"}`}>
          <option value="" disabled>{placeholder}</option>
          {options.map((o) =>
            typeof o === "string"
              ? <option key={o} value={o}>{o}</option>
              : <option key={o.area} value={o.area}>{o.area} — {o.pincode}</option>
          )}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function RepairAddressPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state    = location.state || {};

  const [form, setForm] = useState({
    name: "", phone: "", address: "",
    stateVal: "Bihar", city: "Patna", area: "", pincode: "", notes: "",
  });
  const [errors, setErrors]       = useState({});
  const [customCity, setCustomCity] = useState(false);
  const [customArea, setCustomArea] = useState(false);

  if (!state.modelId) { navigate("/repair"); return null; }

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const handleStateChange = (val) => {
    setForm((f) => ({ ...f, stateVal: val, city: "", area: "", pincode: "" }));
    setErrors({});
    setCustomCity(false);
    setCustomArea(false);
  };

  const handleAreaSelect = (val) => {
    if (val === "__custom__") { setCustomArea(true); set("area", ""); return; }
    const found = PATNA_AREAS.find((a) => a.area === val);
    set("area", val);
    if (found) set("pincode", found.pincode);
  };

  const availableCities = CITIES_BY_STATE[form.stateVal] || [];
  const isPatna = form.city === "Patna";

  const validate = () => {
    const errs = {};
    if (!form.name.trim())  errs.name  = "Name is required";
    if (!form.phone.trim() || !/^[6-9]\d{9}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit mobile number";
    if (!form.address.trim()) errs.address = "Address is required";
    if (!form.stateVal)     errs.stateVal = "Select a state";
    if (!form.city.trim())  errs.city    = "City is required";
    if (!form.area.trim())  errs.area    = "Area is required";
    if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode)) errs.pincode = "Enter a valid 6-digit pincode";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) { toast.error("Please fill all required fields."); return; }
    navigate("/repair/slot", {
      state: {
        ...state,
        name:    form.name,
        phone:   form.phone,
        address: `${form.address}, ${form.area}, ${form.city}, ${form.stateVal} — ${form.pincode}`,
        area:    form.area,
        city:    form.city,
        pincode: form.pincode,
        notes:   form.notes,
        remarks: form.notes,
      },
    });
  };

  const ic = (field) =>
    `w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors[field] ? "border-red-500" : "border-[#27272A]"}`;

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-2xl mx-auto px-4">
        <RepairHeader step={5} />
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>

          <h1 className="text-3xl md:text-4xl font-bold mb-3">Pickup <span className="text-gradient">Details</span></h1>
          <p className="text-gray-400 mb-8">Where should we pick up your {state.modelName}?</p>

          <div className="glass-card p-6 space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Name <span className="text-red-400">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" className={ic("name")} />
              </div>
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Mobile Number <span className="text-red-400">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="10-digit mobile number" className={ic("phone")} />
              </div>
              {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Divider */}
            <div className="border-t border-white/5 pt-1">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">📍 Pickup Location</p>
            </div>

            {/* House address */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">House / Street <span className="text-red-400">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="House no., building, street, landmark" className={ic("address")} />
              </div>
              {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
            </div>

            {/* State */}
            <Dropdown label="State" required value={form.stateVal} onChange={handleStateChange}
              options={INDIA_STATES} placeholder="Select your state" error={errors.stateVal} />

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">City <span className="text-red-400">*</span></label>
              {availableCities.length > 0 && !customCity ? (
                <div className="space-y-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none z-10" />
                    <select value={form.city}
                      onChange={(e) => { set("city", e.target.value); set("area",""); set("pincode",""); setCustomArea(false); }}
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-10 py-3 outline-none focus:border-[#00E599] transition-colors appearance-none ${errors.city?"border-red-500":"border-[#27272A]"} ${!form.city?"text-gray-500":"text-white"}`}>
                      <option value="" disabled>Select city</option>
                      {availableCities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                  <button onClick={() => setCustomCity(true)} className="text-xs text-[#00E599] hover:underline">My city isn't listed →</button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Type your city"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.city?"border-red-500":"border-[#27272A]"}`} />
                  </div>
                  {availableCities.length > 0 && <button onClick={() => setCustomCity(false)} className="text-xs text-gray-500 hover:text-gray-300">← Back to dropdown</button>}
                </div>
              )}
              {errors.city && <p className="text-red-400 text-xs mt-1">{errors.city}</p>}
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Area / Locality <span className="text-red-400">*</span></label>
              {isPatna && !customArea ? (
                <div className="space-y-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none z-10" />
                    <select value={form.area} onChange={(e) => handleAreaSelect(e.target.value)}
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-10 py-3 outline-none focus:border-[#00E599] transition-colors appearance-none ${errors.area?"border-red-500":"border-[#27272A]"} ${!form.area?"text-gray-500":"text-white"}`}>
                      <option value="" disabled>Select area in Patna</option>
                      {PATNA_AREAS.map((a) => <option key={a.area} value={a.area}>{a.area} — {a.pincode}</option>)}
                      <option value="__custom__">Other (type manually)</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. Rajendra Nagar, Sector 14"
                      className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.area?"border-red-500":"border-[#27272A]"}`} />
                  </div>
                  {isPatna && <button onClick={() => { setCustomArea(false); set("area",""); }} className="text-xs text-gray-500 hover:text-gray-300">← Back to Patna areas</button>}
                </div>
              )}
              {errors.area && <p className="text-red-400 text-xs mt-1">{errors.area}</p>}
            </div>

            {/* Pincode */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Pincode <span className="text-red-400">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={form.pincode}
                  onChange={(e) => set("pincode", e.target.value.replace(/\D/g,"").slice(0,6))}
                  placeholder="6-digit pincode" maxLength={6}
                  className={`w-full bg-[#1A1A1A] border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors ${errors.pincode?"border-red-500":"border-[#27272A]"}`} />
              </div>
              {errors.pincode && <p className="text-red-400 text-xs mt-1">{errors.pincode}</p>}
            </div>

            {/* Divider */}
            <div className="border-t border-white/5 pt-1">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">🔧 Problem Description</p>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Describe the Problem
                <span className="text-gray-500 font-normal ml-1">(optional — but very helpful)</span>
              </label>
              <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3}
                placeholder="e.g. Screen cracked on top-right corner, touch still works. Battery drains very fast, phone heats up while charging. Front camera blurry..."
                className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors resize-none" />
              <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#00E599]" />
                The more you describe, the better prepared our technician will be.
              </p>
            </div>

          </div>

          <button onClick={handleContinue} className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4 mt-6">
            Choose Time Slot <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
