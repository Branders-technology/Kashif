
import React from 'react';

interface ConfirmationPromptProps {
  type: string;
  onConfirm: () => void;
  onDismiss: () => void;
  isNight: boolean;
}

const ConfirmationPrompt: React.FC<ConfirmationPromptProps> = ({ type, onConfirm, onDismiss, isNight }) => {
  return (
    <div className="fixed bottom-52 left-6 right-6 z-50 animate-bounce-in">
      <div className={`${isNight ? 'bg-zinc-900/95' : 'bg-white/95'} glass p-5 rounded-2xl shadow-2xl border border-white/10 flex flex-col gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-xl">
            📡
          </div>
          <div>
            <h4 className={`font-bold text-sm ${isNight ? 'text-white' : 'text-black'}`}>
              LIVE REPORT CHECK
            </h4>
            <p className={`text-xs ${isNight ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Is the {type} still at this location?
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold text-sm active:scale-95 transition-transform shadow-lg shadow-blue-500/20"
          >
            Yes, Still Here
          </button>
          <button 
            onClick={onDismiss}
            className={`flex-1 py-3 rounded-xl ${isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'} font-bold text-sm active:scale-95 transition-transform`}
          >
            Not Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPrompt;
