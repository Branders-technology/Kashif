
import React from 'react';

interface AlertBannerProps {
  type: string;
  distance: number;
  isNight: boolean;
}

const AlertBanner: React.FC<AlertBannerProps> = ({ type, distance, isNight }) => {
  return (
    <div className="fixed top-4 left-4 right-4 z-50 animate-slide-down">
      <div className={`${isNight ? 'bg-zinc-900/90' : 'bg-white/90'} glass p-4 rounded-2xl shadow-xl border border-white/10 flex items-center gap-4`}>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${type === 'Police' ? 'bg-blue-500' : 'bg-orange-500'}`}>
          {type === 'Police' ? (
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          )}
        </div>
        <div className="flex-1">
          <h3 className={`font-bold text-lg ${isNight ? 'text-white' : 'text-black'}`}>
            {type} Detected
          </h3>
          <p className={`text-sm ${isNight ? 'text-zinc-400' : 'text-zinc-500'}`}>
            In direction of travel
          </p>
        </div>
        <div className="text-right">
          <span className={`text-xl font-black ${type === 'Police' ? 'text-blue-500' : 'text-orange-500'}`}>
            {Math.round(distance)}m
          </span>
        </div>
      </div>
    </div>
  );
};

export default AlertBanner;
