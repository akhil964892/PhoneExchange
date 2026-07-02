import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Wrench, Clock, Shield, CheckCircle } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";

export default function RepairEstimatePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { brandId, brandName, modelId, modelName, issues } = location.state || {};

  if (!issues || issues.length === 0) {
    navigate("/repair");
    return null;
  }

  const subtotal = issues.reduce((sum, i) => sum + i.price, 0);
  const pickupCharge = 0; // free
  const total = subtotal + pickupCharge;

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-2xl mx-auto px-4">
        <RepairHeader step={4} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Repair <span className="text-gradient">Estimate</span>
          </h1>
          <p className="text-gray-400 mb-8">
            Your transparent cost breakdown for{" "}
            <span className="text-white font-medium">{modelName}</span>
          </p>

          {/* Device Info */}
          <div className="glass-card p-5 mb-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#00E599]/10 rounded-xl flex items-center justify-center">
              <Wrench className="w-6 h-6 text-[#00E599]" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Device</p>
              <p className="font-semibold">
                {brandName} {modelName}
              </p>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="glass-card p-6 mb-4">
            <h3 className="text-lg font-semibold mb-4 pb-3 border-b border-white/5">
              Cost Breakdown
            </h3>
            <div className="space-y-3">
              {issues.map((issue) => (
                <div key={issue.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-[#00E599] flex-shrink-0" />
                    <span className="text-sm">{issue.name}</span>
                  </div>
                  <span className="font-medium">
                    ₹{issue.price.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Pickup & Delivery</span>
                <span className="text-[#00E599] font-medium">FREE</span>
              </div>
              <div className="flex justify-between text-xl font-bold">
                <span>Estimated Total</span>
                <span className="text-[#00E599]">₹{total.toLocaleString()}+</span>
              </div>
            </div>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { icon: <Shield className="w-5 h-5" />, label: "90-Day Warranty" },
              { icon: <Clock className="w-5 h-5" />, label: "Same-Day Repair" },
              { icon: <CheckCircle className="w-5 h-5" />, label: "Genuine Parts" },
            ].map((g, i) => (
              <div key={i} className="glass-card p-4 text-center">
                <div className="text-[#00E599] flex justify-center mb-2">{g.icon}</div>
                <p className="text-xs text-gray-300 font-medium">{g.label}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500 mb-6 text-center">
            * Final price confirmed after physical inspection. No hidden charges.
          </p>

          <button
            onClick={() =>
              navigate("/repair/book", {
                state: { brandId, brandName, modelId, modelName, issues, totalCost: total },
              })
            }
            className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4"
          >
            Book This Repair
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
