
import React, { useState } from 'react';
import { SafetyStatus } from '../types';

interface DashboardIslandProps {
  speed: number;
  limit: number | null;
  safetyStatus: SafetyStatus;
  isNight: boolean;
  onReport: (type: string) => void;
  onSearchClick: () => void;
}

const DashboardIsland: React.FC<DashboardIslandProps> = ({ speed, limit, safetyStatus, isNight, onReport, onSearchClick }) => {
  const [reportOpen, setReportOpen] = useState(false);
  const isDanger = safetyStatus === SafetyStatus.DANGER;
  const isSpeeding = speed > (limit || 100);

  return (
    <div className="fixed bottom-[40px] left-5 right-5 z-[60] flex flex-col items-center">
      {/* Report Quick Selection Overlay */}
      {reportOpen && (
        <div className="flex gap-4 mb-6 animate-bounce-in">
          {[
            { type: 'Police', color: 'bg-blue-500', icon: '👮' },
            { type: 'Hazard', color: 'bg-orange-500', icon: '⚠️' },
            { type: 'Camera', color: 'bg-red-500', icon: '📸' }
          ].map((r) => (
            <button
              key={r.type}
              onClick={() => { onReport(r.type); setReportOpen(false); }}
              className={`${r.color} w-16 h-16 rounded-[24px] shadow-2xl flex items-center justify-center text-2xl active:scale-90 transition-transform`}
            >
              {r.icon}
            </button>
          ))}
        </div>
      )}

      {/* Main Island Container */}
      <div className={`
        w-full max-w-[500px] h-[84px] ${isNight ? 'bg-[#2C2C2E]' : 'bg-white'} 
        rounded-[42px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] 
        flex items-center px-6 transition-all duration-300
        ${isDanger ? 'border-4 border-[#FF3B30]' : 'border-none'}
      `}>
        
        {/* 1. LEFT ACTION: Search */}
        <div className="flex-1 flex justify-start">
           <button onClick={onSearchClick} className="p-2 active:scale-90 transition-transform">
             <svg className={`w-8 h-8 ${isNight ? 'text-zinc-500' : 'text-[#9AA0A6]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
             </svg>
           </button>
        </div>

        {/* 2. CENTER: TELEMETRY CLUSTER */}
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-end justify-center">
            <span className={`text-[34px] font-[800] leading-none tracking-tighter transition-colors 
              ${isSpeeding ? 'text-[#CE0E2D]' : (isNight ? 'text-white' : 'text-[#202124]')}`}>
              {Math.round(speed)}
            </span>
            <span className={`text-[11px] font-[700] tracking-[0.05em] leading-none mt-1 uppercase 
              ${isNight ? 'text-zinc-600' : 'text-[#9AA0A6]'}`}>
              km/h
            </span>
          </div>

          <div className={`w-[1.5px] h-8 mx-4 ${isNight ? 'bg-white/10' : 'bg-zinc-100'}`} />

          <div className="w-[42px] h-[42px] rounded-full bg-white border-[3.5px] border-[#CE0E2D] flex items-center justify-center shadow-[0_3px_6px_rgba(0,0,0,0.08)] transition-transform active:scale-95">
            <span className="text-[16px] font-[900] text-black leading-none">
              {limit || 100}
            </span>
          </div>
        </div>

        {/* 3. RIGHT ACTION: Menu */}
        <div className="flex-1 flex justify-end">
           <button 
             onClick={() => setReportOpen(!reportOpen)}
             className={`p-2 transition-transform duration-300 ${reportOpen ? 'rotate-180' : ''}`}
           >
              <svg className={`w-9 h-9 ${isNight ? 'text-zinc-500' : 'text-[#9AA0A6]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
              </svg>
           </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardIsland;
