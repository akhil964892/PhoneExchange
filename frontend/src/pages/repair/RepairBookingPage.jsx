import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, MapPin, ArrowRight } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";

export default function RepairBookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  if (!state.modelId) {
    navigate("/repair");
    return null;
  }

  const options = [
    {
      id: "doorstep",
      icon: <Home className="w-10 h-10" />,
      title: "Doorstep Pickup",
      desc: "We come to your home, pick up your phone, repair it, and return it — all at your convenience.",
      badge: "Most Popular",
      pros: ["Free pickup & delivery", "Repair at our lab", "Same-day return available"],
      path: "/repair/address",
    },
    {
      id: "walkin",
      icon: <MapPin className="w-10 h-10" />,
      title: "Walk-In to Store",
      desc: "Drop your phone at our A.G Colony store. Wait or come back later — your choice.",
      badge: null,
      pros: ["Immediate diagnosis", "Watch repair in progress", "Quick turnaround"],
      path: "/repair/store",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-2xl mx-auto px-4">
        <RepairHeader step={5} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Choose Service <span className="text-gradient">Method</span>
          </h1>
          <p className="text-gray-400 mb-10">
            How do you want to get your phone repaired?
          </p>

          <div className="flex flex-col gap-5">
            {options.map((opt, i) => (
              <motion.div
                key={opt.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => navigate(opt.path, { state: { ...state, method: opt.id } })}
                className="selection-card relative cursor-pointer flex gap-5 items-start"
              >
                {opt.badge && (
                  <div className="absolute top-4 right-4 bg-[#00E599] text-black text-xs font-bold px-2.5 py-1 rounded-full">
                    {opt.badge}
                  </div>
                )}
                <div className="w-16 h-16 bg-[#00E599]/10 rounded-2xl flex items-center justify-center text-[#00E599] flex-shrink-0">
                  {opt.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold mb-2">{opt.title}</h3>
                  <p className="text-gray-400 text-sm mb-4">{opt.desc}</p>
                  <ul className="space-y-1.5">
                    {opt.pros.map((pro, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-gray-300">
                        <div className="w-1.5 h-1.5 bg-[#00E599] rounded-full flex-shrink-0" />
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-500 mt-1 flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
