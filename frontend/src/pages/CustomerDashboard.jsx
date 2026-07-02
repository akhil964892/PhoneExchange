import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench, TrendingUp, ShoppingBag, Clock, CheckCircle,
  MapPin, Phone, Calendar, ArrowRight, Package,
  Truck, Store, Home, ChevronDown, ChevronUp, XCircle,
  ClipboardCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

const JOURNEY_STAGES = [
  { id:"order_placed",    label:"Order Placed",       icon:<ClipboardCheck className="w-4 h-4"/>, desc:"Your repair request has been submitted.",                          forStatus:["pending"]                  },
  { id:"order_received",  label:"Order Received",      icon:<CheckCircle className="w-4 h-4"/>,    desc:"Our team has reviewed and confirmed your booking.",                forStatus:["order_received"]            },
  { id:"pickup",          label:"Phone Picked Up",     icon:<Truck className="w-4 h-4"/>,          desc:"Our technician picked up your phone from your address.",            forStatus:["picked_up"]                },
  { id:"repair",          label:"Under Repair",        icon:<Wrench className="w-4 h-4"/>,         desc:"Your phone is being repaired at our service lab.",                  forStatus:["under_repair","in_progress"]},
  { id:"ready",           label:"Repair Complete",     icon:<CheckCircle className="w-4 h-4"/>,    desc:"Your phone has been repaired and is ready to be returned.",         forStatus:["ready","completed"]        },
  { id:"returned",        label:"Returned to You",     icon:<Home className="w-4 h-4"/>,           desc:"Phone has been delivered back / collected from store.",             forStatus:[], isDeliveryStage:true     },
];

function getStageIndex(status, deliveryStatus) {
  if (deliveryStatus)                                    return 5;
  if (["ready","completed"].includes(status))            return 4;
  if (["under_repair","in_progress"].includes(status))   return 3;
  if (status === "picked_up")                            return 2;
  if (status === "order_received")                       return 1;
  return 0;
}

const DELIVERY_CONFIG = {
  delivered:         { label:"Delivered to Address", icon:<Truck className="w-3.5 h-3.5"/>,  color:"text-[#00E599]",  bg:"bg-[#00E599]/10",  border:"border-[#00E599]/20"  },
  received_in_store: { label:"Picked Up In-Store",   icon:<Store className="w-3.5 h-3.5"/>, color:"text-purple-400", bg:"bg-purple-500/10", border:"border-purple-500/20" },
};

const TYPE_CONFIG = {
  repair: { label:"Repair",     icon:<Wrench className="w-4 h-4"/>,     color:"text-[#00E599]",  bg:"bg-[#00E599]/10"  },
  sell:   { label:"Sell Phone", icon:<TrendingUp className="w-4 h-4"/>, color:"text-blue-400",   bg:"bg-blue-500/10"   },
  buy:    { label:"Buy Phone",  icon:<ShoppingBag className="w-4 h-4"/>,color:"text-purple-400", bg:"bg-purple-500/10" },
};

const STATUS_CONFIG = {
  pending:       { label:"Pending",        color:"text-yellow-400", bg:"bg-yellow-500/10",  border:"border-yellow-500/20"  },
  order_received:{ label:"Order Received", color:"text-blue-300",   bg:"bg-blue-300/10",    border:"border-blue-300/20"    },
  picked_up:     { label:"Picked Up",      color:"text-blue-400",   bg:"bg-blue-500/10",    border:"border-blue-500/20"    },
  in_progress:   { label:"In Progress",    color:"text-blue-400",   bg:"bg-blue-500/10",    border:"border-blue-500/20"    },
  under_repair:  { label:"Under Repair",   color:"text-orange-400", bg:"bg-orange-500/10",  border:"border-orange-500/20"  },
  ready:         { label:"Ready",          color:"text-[#00E599]",  bg:"bg-[#00E599]/10",   border:"border-[#00E599]/20"   },
  completed:     { label:"Completed",      color:"text-[#00E599]",  bg:"bg-[#00E599]/10",   border:"border-[#00E599]/20"   },
  cancelled:     { label:"Cancelled",      color:"text-red-400",    bg:"bg-red-500/10",     border:"border-red-500/30"     },
};

function DeliveryModal({ onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}/>
      <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:0.95}}
        className="relative glass-card p-6 w-full max-w-sm z-10" style={{borderColor:"rgba(0,229,153,0.2)"}}>
        <h3 className="text-lg font-bold mb-2">How did you get your phone back?</h3>
        <p className="text-gray-400 text-sm mb-5">Confirm to complete the repair journey.</p>
        <div className="space-y-3">
          <button onClick={() => onConfirm("delivered")} disabled={loading}
            className="w-full flex items-center gap-3 p-4 rounded-xl border border-[#27272A] hover:border-[#00E599]/40 hover:bg-[#00E599]/5 transition-all text-left group disabled:opacity-50">
            <div className="w-10 h-10 bg-[#00E599]/10 rounded-xl flex items-center justify-center group-hover:bg-[#00E599]/20">
              <Truck className="w-5 h-5 text-[#00E599]"/>
            </div>
            <div>
              <p className="font-semibold text-sm">Delivered to my address</p>
              <p className="text-xs text-gray-400">Our team brought it back to me</p>
            </div>
          </button>
          <button onClick={() => onConfirm("received_in_store")} disabled={loading}
            className="w-full flex items-center gap-3 p-4 rounded-xl border border-[#27272A] hover:border-purple-500/40 hover:bg-purple-500/5 transition-all text-left group disabled:opacity-50">
            <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:bg-purple-500/20">
              <Store className="w-5 h-5 text-purple-400"/>
            </div>
            <div>
              <p className="font-semibold text-sm">Picked up from store</p>
              <p className="text-xs text-gray-400">I collected from the shop myself</p>
            </div>
          </button>
        </div>
        <button onClick={onClose} className="mt-4 w-full text-sm text-gray-500 hover:text-gray-300 py-2 transition-colors">Cancel</button>
      </motion.div>
    </div>
  );
}

function RepairJourney({ booking, onDeliveryConfirm }) {
  const currentIdx  = getStageIndex(booking.status, booking.delivery_status);
  const isCancelled = booking.status === "cancelled";

  if (isCancelled) return (
    <div className="flex items-center gap-2 mt-3 p-3 rounded-xl bg-red-500/5 border border-red-500/20">
      <XCircle className="w-4 h-4 text-red-400 flex-shrink-0"/>
      <p className="text-sm text-red-400">This booking has been cancelled.</p>
    </div>
  );

  const progressPct = `${(currentIdx / (JOURNEY_STAGES.length - 1)) * 100}%`;

  return (
    <div className="mt-5">
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-4 font-semibold flex items-center gap-2">
        <span className="w-2 h-2 bg-[#00E599] rounded-full inline-block animate-pulse"/>
        Repair Journey
      </p>
      <div className="relative pl-1">
        <div className="absolute left-[19px] top-5 bottom-5 w-0.5 bg-white/5"/>
        <div className="absolute left-[19px] top-5 w-0.5 bg-gradient-to-b from-[#00E599] to-[#00E599]/50 transition-all duration-700" style={{height:progressPct}}/>
        <div className="space-y-4">
          {JOURNEY_STAGES.map((stage, idx) => {
            const isDone       = idx < currentIdx;
            const isActive     = idx === currentIdx;
            const needsConfirm = stage.isDeliveryStage && currentIdx >= 4 && !booking.delivery_status;
            const dc           = booking.delivery_status ? DELIVERY_CONFIG[booking.delivery_status] : null;

            return (
              <div key={stage.id} className="flex items-start gap-3 relative">
                {/* Circle */}
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-300 mt-0.5 ${
                  isDone   ? "bg-[#00E599] text-black shadow-md shadow-[#00E599]/20"
                  : isActive ? "bg-[#00E599]/15 text-[#00E599] border-2 border-[#00E599]"
                  :            "bg-white/5 text-gray-600 border border-white/10"
                }`}>
                  {isDone ? <CheckCircle className="w-4 h-4"/> : stage.icon}
                </div>

                {/* Content card */}
                <div className={`flex-1 pb-1 rounded-xl transition-all duration-300 ${
                  isActive ? "bg-[#00E599]/5 border border-[#00E599]/15 px-3 py-2.5 -ml-1" : "py-1"
                }`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className={`text-sm font-semibold leading-tight ${
                      isDone ? "text-gray-400" : isActive ? "text-white" : "text-gray-500"
                    }`}>
                      {stage.label}
                    </p>
                    {isDone && <span className="text-xs text-[#00E599] font-bold flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Done</span>}
                    {isActive && !stage.isDeliveryStage && (
                      <span className="text-xs text-yellow-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse inline-block"/> In Progress
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-0.5 leading-relaxed ${isDone?"text-gray-600":isActive?"text-gray-400":"text-gray-600"}`}>
                    {stage.desc}
                  </p>
                  {needsConfirm && (
                    <button onClick={() => onDeliveryConfirm(booking)} className="mt-2.5 flex items-center gap-2 btn-primary text-xs py-2 px-4">
                      <Truck className="w-3.5 h-3.5"/> Confirm Return
                    </button>
                  )}
                  {stage.isDeliveryStage && dc && (
                    <span className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${dc.bg} ${dc.color} ${dc.border}`}>
                      {dc.icon} {dc.label}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BookingCard({ booking, onDeliveryConfirm, i }) {
  const [expanded, setExpanded] = useState(false);
  const tc = TYPE_CONFIG[booking.lead_type] || TYPE_CONFIG.repair;
  const sc = STATUS_CONFIG[booking.status]  || STATUS_CONFIG.pending;
  const dc = booking.delivery_status ? DELIVERY_CONFIG[booking.delivery_status] : null;
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});

  return (
    <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} className="glass-card overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${tc.bg}`}>
              <span className={tc.color}>{tc.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`text-sm font-semibold ${tc.color}`}>{tc.label}</span>
                {booking.phone_model && <span className="text-sm text-white font-medium">— {booking.phone_model}</span>}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                {booking.area && <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/>{booking.area}</span>}
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/>{fmtDate(booking.created_at)}</span>
              </div>
              {booking.offered_price && (
                <p className="text-sm font-semibold text-[#00E599] mt-1">
                  ₹{booking.offered_price.toLocaleString()} {booking.lead_type==="repair"?"est.":"offered"}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${sc.bg} ${sc.color} ${sc.border}`}>{sc.label}</span>
            {dc && <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${dc.bg} ${dc.color} ${dc.border}`}>{dc.icon} {dc.label}</span>}
            <button onClick={()=>setExpanded(!expanded)} className="text-gray-500 hover:text-gray-300 transition-colors p-1">
              {expanded ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
            </button>
          </div>
        </div>
        {booking.lead_type === "repair" && <RepairJourney booking={booking} onDeliveryConfirm={onDeliveryConfirm}/>}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.2}} className="overflow-hidden">
            <div className="px-5 pb-5 border-t border-white/5 pt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {booking.address && <div className="flex items-start gap-2"><Home className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Delivery Address</p><p className="text-sm text-white">{booking.address}</p></div></div>}
                {booking.area    && <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Area</p><p className="text-sm text-white">{booking.area}</p></div></div>}
                {booking.preferred_time && <div className="flex items-start gap-2"><Clock className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Time Slot</p><p className="text-sm text-white">{booking.preferred_time}</p></div></div>}
                {booking.phone   && <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Contact</p><p className="text-sm text-white">{booking.phone}</p></div></div>}
              </div>
              {booking.remarks && <div className="p-3 rounded-lg bg-white/3 border border-white/5"><p className="text-xs text-gray-500 mb-1">Remarks</p><p className="text-sm text-gray-300">{booking.remarks}</p></div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [bookings, setBookings]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [activeTab, setActiveTab]       = useState("all");
  const [delivModal, setDelivModal]     = useState(null);
  const [delivLoading, setDelivLoading] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/my/bookings`, { headers:{ Authorization:`Bearer ${token}` } })
      .then((r)=>r.json()).then((d)=>setBookings(Array.isArray(d)?d:[]))
      .catch(()=>toast.error("Failed to load bookings"))
      .finally(()=>setLoading(false));
  }, [token]);

  const confirmDelivery = async (deliveryStatus) => {
    if (!delivModal) return;
    setDelivLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/my/bookings/${delivModal.id}/delivery`, {
        method:"PATCH",
        headers:{"Content-Type":"application/json", Authorization:`Bearer ${token}`},
        body: JSON.stringify({ delivery_status: deliveryStatus }),
      });
      if (!res.ok) throw new Error();
      setBookings((p)=>p.map((b)=>b.id===delivModal.id ? {...b, delivery_status:deliveryStatus, delivery_confirmed_at:new Date().toISOString()} : b));
      toast.success(deliveryStatus==="delivered" ? "Delivery confirmed 🚚" : "In-store pickup confirmed 🏪");
      setDelivModal(null);
    } catch { toast.error("Failed to confirm"); }
    finally  { setDelivLoading(false); }
  };

  const tabs = [
    { key:"all",    label:"All",    count:bookings.length },
    { key:"repair", label:"Repair", count:bookings.filter((b)=>b.lead_type==="repair").length },
    { key:"sell",   label:"Sell",   count:bookings.filter((b)=>b.lead_type==="sell").length   },
    { key:"buy",    label:"Buy",    count:bookings.filter((b)=>b.lead_type==="buy").length    },
  ];
  const filtered = activeTab==="all" ? bookings : bookings.filter((b)=>b.lead_type===activeTab);

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
          className="glass-card p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{borderColor:"rgba(0,229,153,0.15)"}}>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Hey, {user?.name?.split(" ")[0]} 👋</h1>
            <p className="text-gray-400 text-sm">{user?.email} · {user?.phone}</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button onClick={()=>navigate("/repair")} className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4"><Wrench className="w-4 h-4"/> Book Repair</button>
            <button onClick={()=>navigate("/sell")}   className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"><TrendingUp className="w-4 h-4"/> Sell Phone</button>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            {label:"Total",     value:bookings.length,                                              color:"text-white"      },
            {label:"Pending",   value:bookings.filter((b)=>b.status==="pending").length,            color:"text-yellow-400" },
            {label:"Completed", value:bookings.filter((b)=>b.status==="completed").length,          color:"text-[#00E599]"  },
            {label:"Delivered", value:bookings.filter((b)=>b.delivery_status).length,               color:"text-purple-400" },
          ].map((s)=>(
            <div key={s.label} className="glass-card p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map((tab)=>(
            <button key={tab.key} onClick={()=>setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${activeTab===tab.key?"bg-[#00E599] text-black":"bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab===tab.key?"bg-black/20 text-black":"bg-white/10 text-gray-400"}`}>{tab.count}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-10 h-10 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin"/></div>
        ) : filtered.length===0 ? (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="glass-card p-16 text-center">
            <Package className="w-12 h-12 text-gray-600 mx-auto mb-4"/>
            <p className="text-gray-400 text-lg mb-2">No bookings yet</p>
            <p className="text-gray-600 text-sm mb-6">{activeTab==="all"?"Your bookings will appear here.":`No ${activeTab} bookings found.`}</p>
            <button onClick={()=>navigate("/repair")} className="btn-primary flex items-center gap-2 mx-auto">Book Your First Repair <ArrowRight className="w-4 h-4"/></button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filtered.map((b,i)=><BookingCard key={b.id} booking={b} i={i} onDeliveryConfirm={(bk)=>setDelivModal(bk)}/>)}
          </div>
        )}

        <div className="glass-card p-5 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div><p className="font-semibold text-sm">Need help?</p><p className="text-xs text-gray-400 mt-0.5">Call or WhatsApp us directly</p></div>
          <div className="flex gap-3">
            <a href="tel:+919430203515" className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"><Phone className="w-4 h-4"/> Call</a>
            <a href="https://wa.me/919430203515" target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4">WhatsApp Us</a>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {delivModal && <DeliveryModal onConfirm={confirmDelivery} onClose={()=>setDelivModal(null)} loading={delivLoading}/>}
      </AnimatePresence>
    </div>
  );
}
