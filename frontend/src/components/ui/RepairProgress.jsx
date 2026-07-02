import { Check } from 'lucide-react';

const STEPS = ["Brand", "Model", "Issues", "Estimate", "Booking"];

export default function RepairProgress({ step }) {
  return (
    <div className="flex items-start gap-0 mb-10">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < step;
        const isActive = stepNum === step;

        return (
          <div key={label} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#00E599] border-[#00E599] text-black'
                    : isActive
                    ? 'border-[#00E599] text-[#00E599] bg-[#00E599]/10'
                    : 'border-[#27272A] text-gray-600 bg-transparent'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <p
                className={`text-xs mt-1.5 hidden sm:block font-medium whitespace-nowrap transition-colors duration-300 ${
                  isActive ? 'text-white' : isCompleted ? 'text-[#00E599]' : 'text-gray-600'
                }`}
              >
                {label}
              </p>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mt-[-14px] sm:mt-[-22px] transition-all duration-500 ${
                  stepNum < step ? 'bg-[#00E599]' : 'bg-[#27272A]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
