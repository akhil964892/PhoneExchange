import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import RepairHeader from "../../components/ui/RepairHeader";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://127.0.0.1:8000";

const BRAND_COLORS = {
  samsung: "#1428A0",
  apple: "#555555",
  xiaomi: "#FF6900",
  oneplus: "#F5010C",
  realme: "#FFD700",
  vivo: "#415FFF",
  oppo: "#1D8348",
};

export default function RepairBrandPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${BACKEND_URL}/api/brands`)
      .then((res) => res.json())
      .then((data) => {
        setBrands(data);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load brands. Please try again.");
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-8">
      <div className="max-w-4xl mx-auto px-4">
        <RepairHeader step={1} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            Select Your Phone <span className="text-gradient">Brand</span>
          </h1>
          <p className="text-gray-400 mb-10">
            Choose the brand of the device you want repaired
          </p>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-2 border-[#00E599] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {brands.map((brand, i) => (
                <motion.div
                  key={brand.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  className="selection-card flex flex-col items-center gap-3 cursor-pointer"
                  onClick={() =>
                    navigate("/repair/model", {
                      state: { brandId: brand.id, brandName: brand.name },
                    })
                  }
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{
                      background: `${BRAND_COLORS[brand.id] || "#333"}20`,
                    }}
                  >
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="w-10 h-10 object-contain"
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.parentElement.innerHTML = `<span class="text-2xl font-bold text-white">${brand.name[0]}</span>`;
                      }}
                    />
                  </div>
                  <h3 className="text-lg font-semibold">{brand.name}</h3>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
