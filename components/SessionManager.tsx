
import React from 'react';

interface SessionManagerProps {
  onSave: () => void;
  onLoad: () => void;
  onReset: () => void;
  onDeleteSaved: () => void;
  onDownload: () => void;
  isSessionActive: boolean;
  hasSavedSession: boolean;
}

export const SessionManager: React.FC<SessionManagerProps> = ({ 
  onSave, 
  onLoad, 
  onReset,
  onDeleteSaved,
  onDownload, 
  isSessionActive,
  hasSavedSession
}) => {
  const btnBase = "flex-1 text-[11px] font-black py-4 px-6 rounded-2xl shadow-xl transition-all duration-300 uppercase tracking-[0.2em] border-b-4 active:translate-y-1 active:border-b-0";
  
  return (
    <div className="w-full max-w-3xl bg-black/40 backdrop-blur-md p-8 rounded-[2rem] shadow-2xl mb-12 ring-1 ring-white/10 border-l-8 border-pink-500">
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col">
          <h3 className="text-[12px] font-black uppercase tracking-[0.4em] text-gray-400">Archive Protocol</h3>
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-1">Metabolic storage management</p>
        </div>
        {hasSavedSession && (
          <span className="text-[10px] bg-emerald-950/30 text-emerald-400 px-4 py-1.5 rounded-full border border-emerald-500/30 font-black uppercase tracking-widest animate-pulse">
            Stored Liturgy Detected
          </span>
        )}
      </div>
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={onSave}
            disabled={!isSessionActive}
            className={`${btnBase} bg-emerald-600 hover:bg-emerald-500 border-emerald-900 text-white disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-900 disabled:shadow-none`}
          >
            Save Session
          </button>
          
          <button
            onClick={onDownload}
            disabled={!isSessionActive}
            className={`${btnBase} bg-gray-700 hover:bg-gray-600 border-gray-900 text-white disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-900 disabled:shadow-none`}
          >
            Export TXT
          </button>

          <button
            onClick={onReset}
            disabled={!isSessionActive}
            className={`${btnBase} bg-red-700 hover:bg-red-600 border-red-950 text-white disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-900 disabled:shadow-none`}
          >
            Reset Studio
          </button>
        </div>

        {(hasSavedSession) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/5">
            <button
              onClick={onLoad}
              className={`${btnBase} bg-sky-700 hover:bg-sky-600 border-sky-950 text-white`}
            >
              Reload Saved
            </button>
            
            <button
              onClick={onDeleteSaved}
              className={`${btnBase} bg-gray-800 hover:bg-gray-700 border-gray-950 text-gray-400 hover:text-red-400`}
            >
              Purge Local Storage
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
