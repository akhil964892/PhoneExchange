import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import RepairHeader from "../../components/ui/RepairHeader";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

export default function RepairModelPage() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const { brandId, brandName } = location.state || {};

  useEffect(() => {
    if (!brandId) {
      navigate("/repair");
      return;
    }
    fetch(`${BACKEND_URL}/api/models/${brandId}`)
      .then((res) => res.json())
      .then((data) => {
        setModels(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load models.");
        setLoading(false);
      });
  }, [brandId, navigate]);

  if (!brandId) return null;

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-4xl mx-auto px-4">
        <RepairHeader step={2} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            Select Your <span className="text-gradient">Model</span>
          </h1>
          <p className="text-gray-400 mb-10">
            Choose your {brandName} model
          </p>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : models.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <p className="text-gray-400 text-lg">No models found for this brand.</p>
              <button
                className="btn-secondary mt-6"
                onClick={() => navigate("/repair")}
              >
                Go Back
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {models.map((model, i) => (
                <motion.div
                  key={model.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="selection-card flex items-center gap-4 cursor-pointer"
                  onClick={() =>
                    navigate("/repair/issues", {
                      state: {
                        brandId,
                        brandName,
                        modelId: model.id,
                        modelName: model.name,
                      },
                    })
                  }
                >
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <img
                      src={model.image}
                      alt={model.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=100";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{model.name}</h3>
                    <p className="text-gray-400 text-sm">{brandName}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-500 flex-shrink-0" />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
