import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";
import { repairIssues } from "../../lib/repairIssues";
import { toast } from "sonner";

export default function RepairIssuesPage() {
  const [selected, setSelected] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const { brandId, brandName, modelId, modelName } = location.state || {};

  if (!modelId) {
    navigate("/repair");
    return null;
  }

  const toggleIssue = (issue) => {
    setSelected((prev) =>
      prev.find((i) => i.id === issue.id)
        ? prev.filter((i) => i.id !== issue.id)
        : [...prev, issue]
    );
  };

  const isSelected = (id) => selected.some((i) => i.id === id);

  const totalEstimate = selected.reduce((sum, i) => sum + i.price, 0);

  const handleContinue = () => {
    if (selected.length === 0) {
      toast.error("Please select at least one issue to continue.");
      return;
    }
    navigate("/repair/estimate", {
      state: { brandId, brandName, modelId, modelName, issues: selected },
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8 pb-32">
      <div className="max-w-4xl mx-auto px-4">
        <RepairHeader step={3} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            Select Repair <span className="text-gradient">Issues</span>
          </h1>
          <p className="text-gray-400 mb-2">
            What's wrong with your {modelName}?
          </p>
          <p className="text-sm text-[#00E599] mb-10">
            Select all that apply — you can pick multiple issues.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {repairIssues.map((issue, i) => {
              const active = isSelected(issue.id);
              return (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleIssue(issue)}
                  className={`relative glass-card p-5 cursor-pointer transition-all duration-200 ${
                    active
                      ? "border-[#00E599] bg-[#00E599]/5 shadow-[0_0_20px_rgba(0,229,153,0.1)]"
                      : "hover:border-white/20"
                  }`}
                  style={{ borderColor: active ? "#00E599" : undefined }}
                >
                  {active && (
                    <div className="absolute top-3 right-3 w-5 h-5 bg-[#00E599] rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-black" />
                    </div>
                  )}
                  <img
                    src={issue.image}
                    alt={issue.name}
                    className="w-12 h-12 object-contain mb-3 opacity-80"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                  <h4 className="font-semibold text-sm mb-1">{issue.name}</h4>
                  <p className="text-[#00E599] text-xs font-medium">
                    Starts ₹{issue.price.toLocaleString()}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#111] border-t border-white/10 px-4 py-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            {selected.length > 0 ? (
              <>
                <p className="text-sm text-gray-400">
                  {selected.length} issue{selected.length > 1 ? "s" : ""} selected
                </p>
                <p className="text-lg font-bold text-[#00E599]">
                  Est. ₹{totalEstimate.toLocaleString()}+
                </p>
              </>
            ) : (
              <p className="text-gray-400 text-sm">No issues selected yet</p>
            )}
          </div>
          <button
            onClick={handleContinue}
            className="btn-primary flex items-center gap-2"
          >
            View Estimate
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
