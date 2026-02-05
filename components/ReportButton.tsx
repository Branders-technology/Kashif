
import React, { useState } from 'react';

interface ReportButtonProps {
  onReport: (type: string) => void;
  isNight: boolean;
}

const ReportButton: React.FC<ReportButtonProps> = ({ onReport, isNight }) => {
  const [isOpen, setIsOpen] = useState(false);

  const reports = [
    { type: 'Police', color: 'bg-blue-500', icon: '👮' },
    { type: 'Camera', color: 'bg-red-500', icon: '📸' },
    { type: 'Hazard', color: 'bg-orange-500', icon: '⚠️' }
  ];

  return (
    <div className="fixed bottom-52 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="flex flex-col gap-3 mb-4 transition-all duration-300 transform scale-100 origin-bottom">
          {reports.map((r, i) => (
            <button
              key={r.type}
              onClick={() => {
                onReport(r.type);
                setIsOpen(false);
              }}
              className={`w-12 h-12 rounded-full ${r.color} text-white shadow-lg flex items-center justify-center text-xl hover:scale-110 active:scale-95 transition-transform`}
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              {r.icon}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full ${isNight ? 'bg-zinc-700/80' : 'bg-white/80'} glass shadow-xl flex items-center justify-center border border-white/20 active:scale-90 transition-transform`}
      >
        <svg 
          className={`w-8 h-8 ${isNight ? 'text-blue-400' : 'text-blue-500'} transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
};

export default ReportButton;
