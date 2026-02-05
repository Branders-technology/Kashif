import React from 'react';
import { SafetyStatus } from '../types';

interface TopAlertIslandProps {
  activeAlert: { type: string; distance: number } | null;
  safetyStatus: SafetyStatus;
  isNight: boolean;
}

const TopAlertIsland: React.FC<TopAlertIslandProps> = ({ activeAlert, safetyStatus, isNight }) => {
  const isDanger = safetyStatus === SafetyStatus.DANGER;
  const isCaution = safetyStatus === SafetyStatus.CAUTION;
  
  // Always show status pill at minimum
  return (
    <div className="fixed top-[48px] left-0 right-0 z-[100] flex justify-center pointer-events-none px-4">
      <div className={`
        flex items-center gap-4 px-6 py-3 rounded-[32px] shadow-[0_12px_32px_rgba(0,0,0,0.25)] 
        transition-all duration-500 ease-out animate-slide-down pointer-events-auto
        border border-white/10 glass
        ${isDanger ? 'bg-red-600 scale-105' : (isNight ? 'bg-zinc-900/90' : 'bg-zinc-800/95')}
      `}>
        {/* Status indicator icon */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
          ${isDanger ? 'bg-white/20' : (isCaution ? 'bg-orange-500' : 'bg-green-500')}
        `}>
          {isDanger ? (
            <span className="text-xl">⚠️</span>
          ) : (
            <div className={`w-3 h-3 rounded-full bg-white ${!isCaution && !isDanger ? 'animate-pulse' : ''}`} />
          )}
        </div>

        {/* Text Area */}
        <div className="flex flex-col min-w-[120px]">
          <span className="text-white text-[15px] font-black tracking-tight leading-none uppercase">
            {isDanger ? 'Slow Down' : (activeAlert ? `${activeAlert.type} Ahead` : 'Kashif Monitoring')}
          </span>
          <span className={`text-[10px] font-bold tracking-[0.1em] uppercase mt-1 ${isDanger ? 'text-white/80' : 'text-zinc-400'}`}>
             {isDanger ? 'Critical Proximity' : (activeAlert ? `${Math.round(activeAlert.distance)} Meters` : 'Route Clear')}
          </span>
        </div>

        {/* Dynamic Detail (Distance or Safety Level) */}
        {!isDanger && activeAlert && (
           <div className="pl-2 border-l border-white/10 ml-2">
              <span className="text-blue-400 text-lg font-black tracking-tighter">
                {Math.round(activeAlert.distance)}m
              </span>
           </div>
        )}
      </div>
    </div>
  );
};

export default TopAlertIsland;
