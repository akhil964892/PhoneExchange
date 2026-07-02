import { ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import RepairProgress from "./RepairProgress";

export default function RepairHeader({ step }) {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
        >
          <ArrowLeft size={18} />
          Back
        </button>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-200"
        >
          <Home size={18} />
          Home
        </button>
      </div>
      <RepairProgress step={step} />
    </div>
  );
}
