import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, CheckCircle } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

const TIME_SLOTS = [
  { id: "morning",   label: "Morning",   time: "9:00 AM – 12:00 PM", icon: "🌅" },
  { id: "afternoon", label: "Afternoon", time: "12:00 PM – 4:00 PM",  icon: "☀️" },
  { id: "evening",   label: "Evening",   time: "4:00 PM – 8:00 PM",   icon: "🌆" },
];

function getNext7Days() {
  const days = [];
  const today = new Date();
  const dayNames   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      id:      d.toISOString().split("T")[0],
      day:     dayNames[d.getDay()],
      date:    d.getDate(),
      month:   monthNames[d.getMonth()],
      isToday: i === 0,
    });
  }
  return days;
}

export default function RepairSlotPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { token } = useAuth();
  const state     = location.state || {};

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting]     = useState(false);

  const days = getNext7Days();

  if (!state.modelId) { navigate("/repair"); return null; }

  const handleConfirm = async () => {
    if (!selectedDate || !selectedSlot) {
      toast.error("Please select a date and time slot.");
      return;
    }

    const slot          = TIME_SLOTS.find((s) => s.id === selectedSlot);
    const preferred_time = `${selectedDate} ${slot.label} (${slot.time})`;
    const issuesText    = (state.issues || []).map((i) => i.name).join(", ");

    setSubmitting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/submit-lead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name:          state.name,
          phone:         state.phone,
          area:          state.area || "",
          address:       state.address || "",
          preferred_time,
          phone_model:   `${state.brandName} ${state.modelName}`,
          offered_price: state.totalCost || null,
          remarks:       `Issues: ${issuesText}. ${state.remarks || ""}`.trim(),
          lead_type:     "repair",
        }),
      });

      if (!res.ok) throw new Error("Failed");
      toast.success("Repair booked! We'll call you to confirm.");
      navigate("/dashboard", { replace: true });
    } catch {
      toast.error("Booking failed. Please try again or call us.");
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
            Pick a <span className="text-gradient">Time Slot</span>
          </h1>
          <p className="text-gray-400 mb-8">When should we pick up your phone?</p>

          {/* Date picker */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-4">
              <Calendar className="w-4 h-4 text-[#00E599]" /> Select Date
            </div>
            <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
              {days.map((day) => (
                <button key={day.id} onClick={() => setSelectedDate(day.id)}
                  className={`flex flex-col items-center py-3 px-2 rounded-xl border transition-all duration-200 ${selectedDate === day.id ? "border-[#00E599] bg-[#00E599]/10 text-white" : "border-[#27272A] text-gray-400 hover:border-white/20 hover:text-white"}`}>
                  <span className="text-xs font-medium mb-1">{day.day}</span>
                  <span className="text-xl font-bold">{day.date}</span>
                  <span className="text-xs">{day.month}</span>
                  {day.isToday && <span className="text-xs text-[#00E599] font-semibold mt-0.5">Today</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Time slot */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-4">
              <Clock className="w-4 h-4 text-[#00E599]" /> Select Time Slot
            </div>
            <div className="grid grid-cols-1 gap-3">
              {TIME_SLOTS.map((slot) => (
                <button key={slot.id} onClick={() => setSelectedSlot(slot.id)}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${selectedSlot === slot.id ? "border-[#00E599] bg-[#00E599]/10" : "border-[#27272A] hover:border-white/20"}`}>
                  <span className="text-2xl">{slot.icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{slot.label}</p>
                    <p className="text-sm text-gray-400">{slot.time}</p>
                  </div>
                  {selectedSlot === slot.id && <CheckCircle className="w-5 h-5 text-[#00E599]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          {selectedDate && selectedSlot && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5 mb-6" style={{ borderColor: "rgba(0,229,153,0.2)" }}>
              <h4 className="font-semibold text-[#00E599] mb-3 text-sm">Booking Summary</h4>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-gray-400">Device</span><span>{state.brandName} {state.modelName}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Pickup at</span><span className="text-right max-w-[60%]">{state.address}, {state.area}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Slot</span><span>{selectedDate} • {TIME_SLOTS.find(s => s.id === selectedSlot)?.label}</span></div>
                {state.totalCost && (
                  <div className="flex justify-between pt-2 border-t border-white/5 font-semibold">
                    <span className="text-gray-400">Estimate</span>
                    <span className="text-[#00E599]">₹{state.totalCost.toLocaleString()}+</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          <button onClick={handleConfirm} disabled={submitting}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4 disabled:opacity-60">
            {submitting
              ? <><div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> Confirming...</>
              : <><CheckCircle className="w-5 h-5" /> Confirm Repair Booking</>}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
