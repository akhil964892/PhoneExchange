import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wrench, TrendingUp, ShoppingBag, Users, Clock,
  CheckCircle, Filter, RefreshCw, Phone, MapPin,
  Calendar, ChevronDown, Truck, Store, Home,
  Search, DollarSign, Edit3, Save, X, Plus, Trash2,
  ChevronRight, Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

const STATUS_COLORS = {
  pending:     { bg: "bg-yellow-500/10", text: "text-yellow-400",  border: "border-yellow-500/30" },
  in_progress: { bg: "bg-blue-500/10",   text: "text-blue-400",    border: "border-blue-500/30"   },
  completed:   { bg: "bg-[#00E599]/10",  text: "text-[#00E599]",   border: "border-[#00E599]/30"  },
  cancelled:   { bg: "bg-red-500/10",    text: "text-red-400",     border: "border-red-500/30"    },
};

const DELIVERY_COLORS = {
  delivered:         { bg: "bg-[#00E599]/10",  text: "text-[#00E599]",  border: "border-[#00E599]/20",  icon: <Truck className="w-3 h-3" />, label: "Delivered" },
  received_in_store: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20", icon: <Store className="w-3 h-3" />, label: "In-Store"  },
};

const TYPE_ICONS = {
  repair: <Wrench className="w-3.5 h-3.5" />,
  sell:   <TrendingUp className="w-3.5 h-3.5" />,
  buy:    <ShoppingBag className="w-3.5 h-3.5" />,
};

const STATUS_OPTIONS = ["pending", "picked_up", "under_repair", "ready", "completed", "cancelled"];

const REPAIR_STAGES = ["pending", "picked_up", "under_repair", "ready", "completed"];
const REPAIR_STAGE_LABELS = {
  pending:        { label: "New Order",       next: "order_received", nextLabel: "Confirm Order Received" },
  order_received: { label: "Order Received",  next: "picked_up",      nextLabel: "Mark Phone Picked Up"   },
  picked_up:      { label: "Phone Picked Up", next: "under_repair",   nextLabel: "Start Repair"           },
  under_repair:   { label: "Under Repair",    next: "ready",          nextLabel: "Mark Repair Complete"   },
  ready:          { label: "Repair Complete", next: "completed",      nextLabel: "Mark as Delivered"      },
  completed:      { label: "Completed",       next: null,             nextLabel: null                     },
  cancelled:      { label: "Cancelled",       next: null,             nextLabel: null                     },
};
const MAIN_TABS  = [
  { key: "orders", label: "Orders & Bookings", icon: <ShoppingBag className="w-4 h-4" /> },
  { key: "prices", label: "Price Management",  icon: <DollarSign  className="w-4 h-4" /> },
];
const PRICE_TABS = [
  { key: "buyback", label: "Buy-back Prices" },
  { key: "repair",  label: "Repair Costs"    },
];

function StatCard({ icon, label, value, color }) {
  return (
    <div className="glass-card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold">{value ?? "—"}</p>
        <p className="text-sm text-gray-400">{label}</p>
      </div>
    </div>
  );
}

// ── Buy-back Prices ────────────────────────────────────────────────────────────
function BuybackPrices({ token }) {
  const [models, setModels]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [brand, setBrand]       = useState("all");
  const [editId, setEditId]     = useState(null);
  const [editVal, setEditVal]   = useState("");
  const [saving, setSaving]     = useState(null);
  const [showAdd, setShowAdd]   = useState(false);
  const [newM, setNewM]         = useState({ brand_id: "", name: "", base_price: "" });
  const h = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch(`${BACKEND_URL}/api/admin/prices`, { headers: h }); setModels(await r.json()); }
    catch { toast.error("Failed to load"); } finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  const save = async (id) => {
    const p = parseInt(editVal); if (!p || p <= 0) { toast.error("Invalid price"); return; }
    setSaving(id);
    try {
      await fetch(`${BACKEND_URL}/api/admin/prices/${id}`, { method: "PATCH", headers: h, body: JSON.stringify({ base_price: p }) });
      setModels((prev) => prev.map((m) => m.id === id ? { ...m, base_price: p } : m));
      toast.success("Updated"); setEditId(null);
    } catch { toast.error("Failed"); } finally { setSaving(null); }
  };

  const add = async () => {
    if (!newM.brand_id || !newM.name || !newM.base_price) { toast.error("Fill all fields"); return; }
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/prices`, { method: "POST", headers: h, body: JSON.stringify({ ...newM, base_price: parseInt(newM.base_price), image: "" }) });
      const data = await r.json(); setModels((p) => [...p, data]); setNewM({ brand_id: "", name: "", base_price: "" }); setShowAdd(false); toast.success("Added");
    } catch { toast.error("Failed"); }
  };

  const brands = [...new Set(models.map((m) => m.brand_id))];
  const rows   = models.filter((m) => {
    const q = search.toLowerCase();
    return (m.name.toLowerCase().includes(q) || (m.brand_name||"").toLowerCase().includes(q)) && (brand === "all" || m.brand_id === brand);
  });

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search model or brand..."
            className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"><X className="w-3.5 h-3.5" /></button>}
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", ...brands].map((b) => (
            <button key={b} onClick={() => setBrand(b)} className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${brand === b ? "bg-[#00E599] text-black" : "bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
              {b === "all" ? "All" : models.find((m) => m.brand_id === b)?.brand_name || b}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4 ml-auto"><Plus className="w-4 h-4" /> Add Model</button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-4">
            <div className="glass-card p-5" style={{ borderColor: "rgba(0,229,153,0.2)" }}>
              <h4 className="text-sm font-semibold text-[#00E599] mb-4">Add New Phone Model</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[["Brand ID","brand_id","e.g. samsung"],["Model Name","name","e.g. Galaxy S24"],["Base Price (₹)","base_price","e.g. 50000"]].map(([label,key,ph]) => (
                  <div key={key}>
                    <label className="text-xs text-gray-400 mb-1 block">{label}</label>
                    <input value={newM[key]} onChange={(e) => setNewM({ ...newM, [key]: e.target.value })} placeholder={ph} type={key === "base_price" ? "number" : "text"}
                      className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#00E599] transition-colors" />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={add} className="btn-primary flex items-center gap-2 text-sm py-2 px-4"><Save className="w-4 h-4" /> Save</button>
                <button onClick={() => setShowAdd(false)} className="btn-secondary text-sm py-2 px-4">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5"><p className="font-semibold">Buy-back Base Prices <span className="ml-2 text-sm text-gray-400 font-normal">({rows.length})</span></p></div>
        {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-white/5 text-xs text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3 text-left">Brand</th><th className="px-6 py-3 text-left">Model</th><th className="px-6 py-3 text-left">Base Price</th><th className="px-6 py-3 text-left">Action</th>
              </tr></thead>
              <tbody>
                {rows.map((m, i) => (
                  <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4"><span className="text-sm font-medium capitalize">{m.brand_name || m.brand_id}</span></td>
                    <td className="px-6 py-4"><span className="text-sm">{m.name}</span></td>
                    <td className="px-6 py-4">
                      {editId === m.id
                        ? <div className="flex items-center gap-2"><span className="text-gray-400 text-sm">₹</span><input type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)} onKeyDown={(e) => { if (e.key==="Enter") save(m.id); if (e.key==="Escape") setEditId(null); }} className="w-28 bg-[#1A1A1A] border border-[#00E599]/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none" autoFocus /></div>
                        : <span className="text-sm font-semibold text-[#00E599]">₹{m.base_price?.toLocaleString("en-IN")}</span>}
                    </td>
                    <td className="px-6 py-4">
                      {editId === m.id
                        ? <div className="flex gap-2">
                            <button onClick={() => save(m.id)} disabled={saving===m.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00E599] text-black rounded-lg text-xs font-semibold disabled:opacity-60">{saving===m.id?<div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"/>:<Save className="w-3.5 h-3.5"/>} Save</button>
                            <button onClick={() => setEditId(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-gray-400 rounded-lg text-xs border border-white/10"><X className="w-3.5 h-3.5"/> Cancel</button>
                          </div>
                        : <button onClick={() => { setEditId(m.id); setEditVal(String(m.base_price)); }} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-gray-400 rounded-lg text-xs border border-white/10 hover:text-white hover:bg-white/10 transition-colors"><Edit3 className="w-3.5 h-3.5"/> Edit Price</button>}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Repair Costs ──────────────────────────────────────────────────────────────
function RepairCosts({ token }) {
  const [data, setData]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [brand, setBrand]         = useState("all");
  const [selected, setSelected]   = useState(null);
  const [editComp, setEditComp]   = useState(null);
  const [editVal, setEditVal]     = useState("");
  const [saving, setSaving]       = useState(null);
  const [deleting, setDeleting]   = useState(null);
  const [showAdd, setShowAdd]     = useState(false);
  const [newComp, setNewComp]     = useState({ name: "", cost: "" });
  const h = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await fetch(`${BACKEND_URL}/api/admin/repair-costs`, { headers: h }); setData(await r.json()); }
    catch { toast.error("Failed to load"); } finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  // Keep selected in sync after mutations
  useEffect(() => { if (selected) { const u = data.find((m) => m.model_id === selected.model_id); if (u) setSelected(u); } }, [data]);

  const saveCost = async (comp, val) => {
    const cost = parseInt(val); if (isNaN(cost)||cost<0) { toast.error("Invalid cost"); return; }
    setSaving(comp);
    try {
      await fetch(`${BACKEND_URL}/api/admin/repair-costs/${selected.model_id}`, { method:"PATCH", headers:h, body: JSON.stringify({ component: comp, cost }) });
      setData((p) => p.map((m) => m.model_id===selected.model_id ? { ...m, components: { ...m.components, [comp]: cost } } : m));
      toast.success("Updated"); setEditComp(null);
    } catch { toast.error("Failed"); } finally { setSaving(null); }
  };

  const deleteComp = async (comp) => {
    if (!window.confirm(`Remove "${comp}"?`)) return;
    setDeleting(comp);
    try {
      await fetch(`${BACKEND_URL}/api/admin/repair-costs/${selected.model_id}/components/${encodeURIComponent(comp)}`, { method:"DELETE", headers:h });
      setData((p) => p.map((m) => { if (m.model_id!==selected.model_id) return m; const c={...m.components}; delete c[comp]; return {...m,components:c}; }));
      toast.success("Removed");
    } catch { toast.error("Failed"); } finally { setDeleting(null); }
  };

  const addComp = async () => {
    if (!newComp.name.trim()) { toast.error("Name required"); return; }
    const cost = parseInt(newComp.cost)||0;
    try {
      await fetch(`${BACKEND_URL}/api/admin/repair-costs/${selected.model_id}/components`, { method:"POST", headers:h, body: JSON.stringify({ component: newComp.name.trim(), cost }) });
      setData((p) => p.map((m) => m.model_id===selected.model_id ? { ...m, components: { ...m.components, [newComp.name.trim()]: cost } } : m));
      setNewComp({ name:"", cost:"" }); setShowAdd(false); toast.success("Component added");
    } catch { toast.error("Failed"); }
  };

  const brands = [...new Set(data.map((m) => m.brand_id))];
  const rows   = data.filter((m) => {
    const q = search.toLowerCase();
    return (m.model_name?.toLowerCase().includes(q)||(m.brand_name||"").toLowerCase().includes(q)) && (brand==="all"||m.brand_id===brand);
  });

  // ── Model grid ──
  if (!selected) return (
    <div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search model or brand..."
            className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-[#00E599] transition-colors" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"><X className="w-3.5 h-3.5" /></button>}
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all",...brands].map((b) => (
            <button key={b} onClick={() => setBrand(b)} className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${brand===b?"bg-[#00E599] text-black":"bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
              {b==="all"?"All":data.find((m)=>m.brand_id===b)?.brand_name||b}
            </button>
          ))}
        </div>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin"/></div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((model) => {
            const comps  = model.components || {};
            const total  = Object.keys(comps).length;
            const priced = Object.values(comps).filter((v) => v > 0).length;
            const top    = Object.entries(comps).filter(([,v])=>v>0).slice(0,3);
            return (
              <motion.button key={model.model_id} initial={{ opacity:0,y:8 }} animate={{ opacity:1,y:0 }}
                onClick={() => setSelected(model)} className="glass-card p-5 text-left hover:border-[#00E599]/30 transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold group-hover:text-[#00E599] transition-colors">{model.model_name}</p>
                    <p className="text-xs text-gray-400 capitalize mt-0.5">{model.brand_name}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-[#00E599] transition-colors mt-0.5"/>
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{priced} of {total} priced</span><span>{total>0?Math.round((priced/total)*100):0}%</span></div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-[#00E599] rounded-full" style={{ width:`${total>0?(priced/total)*100:0}%` }}/></div>
                </div>
                {top.length>0 ? (
                  <div className="space-y-1">
                    {top.map(([name,cost]) => (
                      <div key={name} className="flex justify-between text-xs">
                        <span className="text-gray-400 truncate pr-2">{name}</span>
                        <span className="text-[#00E599] font-semibold flex-shrink-0">₹{cost.toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                    {priced>3 && <p className="text-xs text-gray-600">+{priced-3} more...</p>}
                  </div>
                ) : <p className="text-xs text-gray-600 italic">No costs set — click to add</p>}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );

  // ── Component detail ──
  const entries = Object.entries(selected.components||{}).sort(([a],[b])=>a.localeCompare(b));
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => { setSelected(null); setEditComp(null); setShowAdd(false); }} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 border border-white/10 transition-colors">← Back</button>
        <div>
          <h3 className="font-bold text-lg">{selected.model_name}</h3>
          <p className="text-xs text-gray-400 capitalize">{selected.brand_name}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4 ml-auto"><Plus className="w-4 h-4"/> Add Component</button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity:0,height:0 }} animate={{ opacity:1,height:"auto" }} exit={{ opacity:0,height:0 }} className="overflow-hidden mb-4">
            <div className="glass-card p-5" style={{ borderColor:"rgba(0,229,153,0.2)" }}>
              <h4 className="text-sm font-semibold text-[#00E599] mb-4">Add New Component</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Component Name</label>
                  <input value={newComp.name} onChange={(e) => setNewComp({...newComp,name:e.target.value})} placeholder="e.g. Earpiece Speaker"
                    className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#00E599] transition-colors"/>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Repair Cost (₹)</label>
                  <input type="number" value={newComp.cost} onChange={(e) => setNewComp({...newComp,cost:e.target.value})} placeholder="e.g. 1500"
                    className="w-full bg-[#1A1A1A] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#00E599] transition-colors"/>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={addComp} className="btn-primary flex items-center gap-2 text-sm py-2 px-4"><Save className="w-4 h-4"/> Add</button>
                <button onClick={() => setShowAdd(false)} className="btn-secondary text-sm py-2 px-4">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <p className="font-semibold">Repair Components <span className="ml-2 text-sm text-gray-400 font-normal">({entries.length})</span></p>
          <p className="text-xs text-gray-500">{Object.values(selected.components||{}).filter((v)=>v>0).length} of {entries.length} priced</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-white/5 text-xs text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-3 text-left">Component</th><th className="px-6 py-3 text-left">Repair Cost</th><th className="px-6 py-3 text-left">Actions</th>
            </tr></thead>
            <tbody>
              {entries.map(([comp,cost],i) => (
                <motion.tr key={comp} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.02 }} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2"><Tag className="w-3.5 h-3.5 text-gray-500 flex-shrink-0"/><span className="text-sm">{comp}</span></div>
                  </td>
                  <td className="px-6 py-4">
                    {editComp===comp
                      ? <div className="flex items-center gap-2"><span className="text-gray-400 text-sm">₹</span><input type="number" value={editVal} onChange={(e)=>setEditVal(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter")saveCost(comp,editVal);if(e.key==="Escape")setEditComp(null);}} className="w-28 bg-[#1A1A1A] border border-[#00E599]/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none" autoFocus/></div>
                      : <span className={`text-sm font-semibold ${cost>0?"text-[#00E599]":"text-gray-600 italic"}`}>{cost>0?`₹${cost.toLocaleString("en-IN")}`:"Not set"}</span>}
                  </td>
                  <td className="px-6 py-4">
                    {editComp===comp
                      ? <div className="flex gap-2">
                          <button onClick={()=>saveCost(comp,editVal)} disabled={saving===comp} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00E599] text-black rounded-lg text-xs font-semibold disabled:opacity-60">{saving===comp?<div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"/>:<Save className="w-3.5 h-3.5"/>} Save</button>
                          <button onClick={()=>setEditComp(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-gray-400 rounded-lg text-xs border border-white/10"><X className="w-3.5 h-3.5"/> Cancel</button>
                        </div>
                      : <div className="flex gap-2">
                          <button onClick={()=>{setEditComp(comp);setEditVal(String(cost));}} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-gray-400 rounded-lg text-xs border border-white/10 hover:text-white hover:bg-white/10 transition-colors"><Edit3 className="w-3.5 h-3.5"/> Edit</button>
                          <button onClick={()=>deleteComp(comp)} disabled={deleting===comp} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg text-xs border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50">{deleting===comp?<div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin"/>:<Trash2 className="w-3.5 h-3.5"/>}</button>
                        </div>}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { token } = useAuth();
  const [mainTab, setMainTab]     = useState("orders");
  const [priceTab, setPriceTab]   = useState("buyback");
  const [stats, setStats]         = useState(null);
  const [leads, setLeads]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [typeFilter, setType]     = useState("all");
  const [statusFilter, setStatus] = useState("all");
  const [updating, setUpdating]   = useState(null);
  const [expanded, setExpanded]   = useState(null);
  const h = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sR,lR] = await Promise.all([fetch(`${BACKEND_URL}/api/admin/stats`,{headers:h}), fetch(`${BACKEND_URL}/api/admin/leads`,{headers:h})]);
      const [s,l]   = await Promise.all([sR.json(), lR.json()]);
      setStats(s); setLeads(Array.isArray(l)?l:[]);
    } catch { toast.error("Failed to load"); } finally { setLoading(false); }
  }, [token]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await fetch(`${BACKEND_URL}/api/admin/leads/${id}/status`,{method:"PATCH",headers:h,body:JSON.stringify({status})});
      setLeads((p)=>p.map((l)=>l.id===id?{...l,status}:l)); toast.success("Updated");
    } catch { toast.error("Failed"); } finally { setUpdating(null); }
  };

  const rows = leads.filter((l)=>(typeFilter==="all"||l.lead_type===typeFilter)&&(statusFilter==="all"||l.status===statusFilter));
  const fmtD = (iso) => new Date(iso).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  const fmtT = (iso) => new Date(iso).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-7xl mx-auto px-4">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">Admin <span className="text-gradient">Dashboard</span></h1>
            <p className="text-gray-400 mt-1">Manage orders, bookings and pricing</p>
          </div>
          <button onClick={fetchData} className="btn-secondary flex items-center gap-2 text-sm py-2.5">
            <RefreshCw className={`w-4 h-4 ${loading?"animate-spin":""}`}/> Refresh
          </button>
        </div>

        {stats && (
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard icon={<Wrench className="w-6 h-6 text-[#00E599]"/>}       label="Repair Bookings"  value={stats.repair_leads}    color="bg-[#00E599]/10"  />
            <StatCard icon={<TrendingUp className="w-6 h-6 text-blue-400"/>}    label="Sell Requests"    value={stats.sell_leads}      color="bg-blue-500/10"   />
            <StatCard icon={<ShoppingBag className="w-6 h-6 text-purple-400"/>} label="Buy Inquiries"    value={stats.buy_leads}       color="bg-purple-500/10" />
            <StatCard icon={<Users className="w-6 h-6 text-orange-400"/>}       label="Customers"        value={stats.total_customers} color="bg-orange-500/10" />
            <StatCard icon={<Clock className="w-6 h-6 text-yellow-400"/>}       label="Pending"          value={stats.pending}         color="bg-yellow-500/10" />
            <StatCard icon={<CheckCircle className="w-6 h-6 text-[#00E599]"/>}  label="Completed"        value={stats.completed}       color="bg-[#00E599]/10"  />
            <StatCard icon={<Truck className="w-6 h-6 text-purple-400"/>}       label="Delivered"        value={stats.delivered}       color="bg-purple-500/10" />
            <div className="glass-card p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0"><span className="text-2xl">📊</span></div>
              <div><p className="text-2xl font-bold">{stats.total_leads}</p><p className="text-sm text-gray-400">Total Leads</p></div>
            </div>
          </motion.div>
        )}

        {/* Main tabs */}
        <div className="flex gap-2 mb-6 border-b border-white/5">
          {MAIN_TABS.map((t) => (
            <button key={t.key} onClick={()=>setMainTab(t.key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${mainTab===t.key?"border-[#00E599] text-[#00E599]":"border-transparent text-gray-400 hover:text-white"}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Orders tab */}
        {mainTab==="orders" && (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <Filter className="w-4 h-4 text-gray-400"/>
              {["all","repair","sell","buy"].map((f)=>(
                <button key={f} onClick={()=>setType(f)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${typeFilter===f?"bg-[#00E599] text-black":"bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
                  {f==="all"?"All Types":f}
                </button>
              ))}
              <span className="text-gray-600">|</span>
              {["all","pending","in_progress","completed","cancelled"].map((s)=>(
                <button key={s} onClick={()=>setStatus(s)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${statusFilter===s?"bg-[#00E599] text-black":"bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
                  {s==="all"?"All Status":s.replace("_"," ")}
                </button>
              ))}
            </div>

            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="font-semibold text-lg">Orders & Bookings <span className="ml-2 text-sm text-gray-400 font-normal">({rows.length})</span></h2>
              </div>
              {loading ? <div className="flex justify-center py-16"><div className="w-10 h-10 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin"/></div>
              : rows.length===0 ? <div className="py-16 text-center text-gray-500">No orders found</div>
              : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead><tr className="border-b border-white/5 text-xs text-gray-500 uppercase tracking-wider">
                      <th className="px-4 py-3 text-left">Customer</th><th className="px-4 py-3 text-left">Type</th>
                      <th className="px-4 py-3 text-left">Device</th><th className="px-4 py-3 text-left">Address</th>
                      <th className="px-4 py-3 text-left">Date</th><th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Delivery</th><th className="px-4 py-3 text-left">Update</th>
                    </tr></thead>
                    <tbody>
                      {rows.map((lead,i) => {
                        const sc = STATUS_COLORS[lead.status]||STATUS_COLORS.pending;
                        const dc = lead.delivery_status ? DELIVERY_COLORS[lead.delivery_status] : null;
                        const exp = expanded===lead.id;
                        return (
                          <>
                            <motion.tr key={lead.id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.025}} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                              <td className="px-4 py-4"><p className="font-medium text-sm">{lead.name}</p><div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5"><Phone className="w-3 h-3"/>{lead.phone}</div></td>
                              <td className="px-4 py-4">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${lead.lead_type==="repair"?"bg-[#00E599]/10 text-[#00E599] border-[#00E599]/20":lead.lead_type==="sell"?"bg-blue-500/10 text-blue-400 border-blue-500/20":"bg-purple-500/10 text-purple-400 border-purple-500/20"}`}>
                                  {TYPE_ICONS[lead.lead_type]} {lead.lead_type}
                                </span>
                              </td>
                              <td className="px-4 py-4"><p className="text-sm font-medium">{lead.phone_model||"—"}</p>{lead.offered_price&&<p className="text-xs text-[#00E599] mt-0.5">₹{lead.offered_price.toLocaleString()}</p>}</td>
                              <td className="px-4 py-4 max-w-[160px]">
                                {(lead.address||lead.area)
                                  ? <button onClick={()=>setExpanded(exp?null:lead.id)} className="text-left group"><p className="text-xs text-gray-300 truncate max-w-[140px] group-hover:text-white">{lead.address||lead.area}</p><p className="text-xs text-[#00E599] mt-0.5 group-hover:underline">{exp?"hide":"more"}</p></button>
                                  : <span className="text-gray-600 text-xs">—</span>}
                              </td>
                              <td className="px-4 py-4"><div className="flex items-center gap-1 text-sm text-gray-300"><Calendar className="w-3.5 h-3.5 text-gray-500"/>{fmtD(lead.created_at)}</div><p className="text-xs text-gray-500 mt-0.5">{fmtT(lead.created_at)}</p></td>
                              <td className="px-4 py-4"><span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${sc.bg} ${sc.text} ${sc.border}`}>{lead.status?.replace("_"," ")||"pending"}</span></td>
                              <td className="px-4 py-4">
                                {dc ? <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${dc.bg} ${dc.text} ${dc.border}`}>{dc.icon} {dc.label}</span>
                                    : <span className="text-xs text-gray-600">Not confirmed</span>}
                              </td>
                              <td className="px-4 py-4">
                                {lead.lead_type === "repair" ? (
                                  /* Repair: step-by-step only */
                                  (() => {
                                    const st  = lead.status || "pending";
                                    const cfg = REPAIR_STAGE_LABELS[st] || REPAIR_STAGE_LABELS.pending;
                                    return (
                                      <div className="flex flex-col gap-1.5">
                                        {cfg.next && (
                                          <button
                                            disabled={updating === lead.id}
                                            onClick={() => updateStatus(lead.id, cfg.next)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00E599]/10 text-[#00E599] border border-[#00E599]/30 rounded-lg text-xs font-semibold hover:bg-[#00E599]/20 transition-colors disabled:opacity-50 whitespace-nowrap"
                                          >
                                            {updating === lead.id
                                              ? <div className="w-3 h-3 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin"/>
                                              : <ChevronRight className="w-3.5 h-3.5"/>
                                            }
                                            {cfg.nextLabel}
                                          </button>
                                        )}
                                        <button
                                          disabled={updating === lead.id || st === "cancelled"}
                                          onClick={() => updateStatus(lead.id, "cancelled")}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-40 whitespace-nowrap"
                                        >
                                          <X className="w-3 h-3"/> Cancel
                                        </button>
                                      </div>
                                    );
                                  })()
                                ) : (
                                  /* Sell/Buy: free dropdown */
                                  <div className="relative">
                                    <select value={lead.status||"pending"} disabled={updating===lead.id} onChange={(e)=>updateStatus(lead.id,e.target.value)}
                                      className="bg-[#1A1A1A] border border-[#27272A] text-white text-xs rounded-lg px-3 py-2 outline-none cursor-pointer hover:border-[#00E599]/40 disabled:opacity-50 appearance-none pr-7">
                                      {STATUS_OPTIONS.map((s)=><option key={s} value={s}>{s.replace("_"," ")}</option>)}
                                    </select>
                                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none"/>
                                  </div>
                                )}
                              </td>
                            </motion.tr>
                            {exp && (
                              <tr className="bg-white/2 border-b border-white/5">
                                <td colSpan={8} className="px-6 py-4">
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                    {lead.address&&<div className="flex items-start gap-2"><Home className="w-4 h-4 text-[#00E599] mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Full Address</p><p>{lead.address}</p></div></div>}
                                    {lead.area&&<div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-[#00E599] mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Area</p><p>{lead.area}</p></div></div>}
                                    {lead.preferred_time&&<div className="flex items-start gap-2"><Clock className="w-4 h-4 text-[#00E599] mt-0.5 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Preferred Time</p><p>{lead.preferred_time}</p></div></div>}
                                    {lead.remarks&&<div className="flex items-start gap-2 sm:col-span-3"><div className="w-4 h-4 flex-shrink-0"/><div><p className="text-xs text-gray-500 mb-0.5">Remarks</p><p className="text-gray-300">{lead.remarks}</p></div></div>}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Prices tab */}
        {mainTab==="prices" && (
          <>
            <div className="flex gap-2 mb-6">
              {PRICE_TABS.map((t)=>(
                <button key={t.key} onClick={()=>setPriceTab(t.key)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${priceTab===t.key?"bg-[#00E599] text-black":"bg-white/5 text-gray-400 border border-white/10 hover:text-white"}`}>
                  {t.label}
                </button>
              ))}
            </div>
            {priceTab==="buyback" && <BuybackPrices token={token}/>}
            {priceTab==="repair"  && <RepairCosts   token={token}/>}
          </>
        )}

      </div>
    </div>
  );
}
