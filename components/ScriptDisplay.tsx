
import React, { forwardRef, useRef } from 'react';
import type { ConversationEntry } from '../types';

interface ScriptDisplayProps {
  conversation: ConversationEntry[];
  onDownload?: () => void;
  onMasterAudio?: () => void;
  isMastering?: boolean;
  masterProgress?: number;
}

const formatModelOutputLine = (
  line: string, 
  uniqueLineKey: string
): React.ReactNode => {
  const match = line.match(/^\s*(\*\*?|)([\w\s."()✨🎙]+?)\1\s*:\s*(.*)/i);
  
  const baseClasses = `group flex items-start gap-6 rounded-2xl px-6 py-4 -mx-2 mb-6 transition-all duration-300 hover:bg-white/[0.03] border-l-4 border-transparent`;

  if (match) {
    const speaker = match[2].trim();
    const dialogue = match[3];
    
    let speakerColor = 'text-white'; 
    if (speaker.startsWith('Ryo')) speakerColor = 'text-sky-300';
    else if (speaker.startsWith('Kita Ikuyo')) speakerColor = 'text-rose-400';
    else if (speaker.startsWith('Anna')) speakerColor = 'text-indigo-400';
    else if (speaker.startsWith('Utaha Kasumigaoka')) speakerColor = 'text-emerald-400';
    else if (speaker.startsWith('Shinka Nibutani')) speakerColor = 'text-pink-400';
    else if (speaker.startsWith('Marin Kitagawa')) speakerColor = 'text-amber-400';
    else if (speaker.startsWith('Aoba Suzukaze')) speakerColor = 'text-lime-400';
    else if (speaker.startsWith('Zero Two')) speakerColor = 'text-red-400 font-bold';
    else if (speaker.startsWith('Haruhi Suzumiya')) speakerColor = 'text-yellow-300';
    else if (speaker.startsWith('Homura Akemi')) speakerColor = 'text-purple-400';
    
    return (
      <div 
        key={`${uniqueLineKey}-dialogue`} 
        id={`script-line-${uniqueLineKey}`}
        className={baseClasses}
      >
        <div className="flex-1">
          <span className={`text-[11px] font-black uppercase tracking-[0.3em] block mb-2 opacity-90 ${speakerColor}`}>{speaker}</span>
          <span className={`text-[19px] font-medium leading-[1.65] block tracking-tight text-gray-50 antialiased`}>
            {dialogue}
          </span>
        </div>
      </div>
    );
  }

  if (!line.trim()) return <div key={`${uniqueLineKey}-spacer`} className="h-4" />;

  return (
    <div 
      key={`${uniqueLineKey}-line`} 
      className="px-6 py-2 mb-4"
    >
      <div className="flex-1 text-gray-400 italic text-lg border-l-2 border-gray-700/50 pl-6 py-3 leading-relaxed font-medium antialiased">{line}</div>
    </div>
  );
};

export const ScriptDisplay = forwardRef<HTMLDivElement, ScriptDisplayProps>(({ 
  conversation, 
  onDownload, 
  onMasterAudio, 
  isMastering = false, 
  masterProgress = 0 
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => containerRef.current!, []);

  return (
    <div className="w-full max-w-4xl bg-black p-8 sm:p-12 rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,0.9)] ring-1 ring-white/10 mt-10 mb-10 transition-all duration-500 border-t border-pink-500/40">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
        <div className="flex flex-col">
            <h2 className="text-4xl font-black text-white flex items-center gap-4 uppercase tracking-tighter italic">
                <span className="text-pink-500">Theological</span> <span>Script</span>
            </h2>
            <p className="text-[12px] text-gray-500 uppercase tracking-[0.4em] font-black mt-3 opacity-100 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
              Metabolic Exegesis Protocol v2.5
            </p>
        </div>
        
        <div className="flex gap-4">
          {onDownload && (
            <button 
              onClick={onDownload}
              className="flex items-center gap-2 text-[11px] font-black text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-6 py-3 rounded-xl border border-white/10 transition-all uppercase tracking-widest"
            >
              Archive Text
            </button>
          )}
        </div>
      </div>

      <div 
        ref={containerRef}
        className="bg-[#050505] p-8 sm:p-10 rounded-3xl text-base leading-relaxed max-h-[80vh] overflow-y-auto shadow-[inset_0_2px_20px_rgba(0,0,0,0.8)] scroll-smooth custom-scrollbar border border-white/5 mb-10"
        aria-live="polite"
      >
        <div className="font-sans">
          {conversation.map((entry) => {
            if (entry.source === 'user-text') {
              return (
                <div 
                  key={entry.id} 
                  className={`group flex items-start gap-6 rounded-2xl px-8 py-6 -mx-2 mb-10 transition-all duration-300 bg-emerald-950/10 border-l-4 border-emerald-500/50`}
                >
                  <div className="flex-1">
                    <strong className="text-emerald-400 block mb-3 uppercase text-[11px] tracking-[0.4em] font-black opacity-90">Seeker Manifestation:</strong>
                    <span className={`text-xl italic leading-relaxed block font-medium text-emerald-50 antialiased`}>"{entry.text}"</span>
                  </div>
                </div>
              );
            } else if (entry.source === 'user-chart-request' || entry.source === 'user-image') {
              const colorClass = entry.source === 'user-chart-request' ? 'text-purple-400' : 'text-teal-400';
              const label = entry.source === 'user-chart-request' ? 'Cosmic Anatomy Offering' : 'Iconographic Emittance';
              const bgColor = entry.source === 'user-chart-request' ? 'bg-purple-950/10' : 'bg-teal-950/10';
              const borderColor = entry.source === 'user-chart-request' ? 'border-purple-500/50' : 'border-teal-500/50';
              
              return (
                <div key={entry.id} className={`mb-12 rounded-3xl p-8 ${bgColor} border-l-4 ${borderColor} ring-1 ring-white/5`}>
                  <strong className={`${colorClass} block mb-5 uppercase text-[12px] tracking-[0.5em] font-black`}>{label}</strong>
                  {entry.text && <span className="text-white italic block mb-8 text-xl leading-[1.6] font-medium opacity-90">"{entry.text}"</span>}
                  {entry.imageData && (
                    <div className="relative group">
                      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                      <img 
                        src={entry.imageData} 
                        alt={entry.text || label} 
                        className="max-w-full sm:max-w-xl max-h-[600px] rounded-2xl border border-white/10 shadow-2xl object-cover hover:scale-[1.01] transition-transform duration-700 cursor-zoom-in"
                      />
                    </div>
                  )}
                </div>
              );
            }
            else if (entry.source === 'model') {
              return entry.text?.split('\n').map((line, lineIndex) => {
                const uniqueId = `${entry.id}-${lineIndex}`;
                return formatModelOutputLine(line, uniqueId);
              }) || null;
            } else if (entry.source === 'system-message') {
               return (
                <div key={entry.id} className="mb-10 p-8 bg-red-950/20 rounded-3xl border-l-4 border-red-500 shadow-2xl ring-1 ring-red-500/10">
                  <strong className="text-red-400 block mb-3 uppercase text-[11px] tracking-[0.4em] font-black opacity-90">Studio Intervention</strong>
                  <span className="text-white italic text-xl leading-relaxed font-semibold antialiased opacity-95">{entry.text}</span>
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>

      {/* FINALIZATION CONSOLE */}
      {onMasterAudio && (
        <div className="mt-12 pt-12 border-t border-white/5 text-center">
          <div className="mb-8">
            <h3 className="text-[13px] font-black text-gray-500 uppercase tracking-[0.6em] mb-3">Episode Metabolism</h3>
            <p className="text-base text-gray-400 font-medium opacity-80 antialiased">Render the complete liturgy into a high-fidelity metabolic file.</p>
          </div>
          
          <button
            onClick={onMasterAudio}
            disabled={isMastering || conversation.length === 0}
            className={`w-full py-6 rounded-3xl text-[13px] font-black uppercase tracking-[0.5em] transition-all duration-500 border-b-[10px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden group
              ${isMastering 
                ? 'bg-gray-800/50 border-gray-950 text-gray-600 cursor-not-allowed translate-y-2 border-b-2 shadow-none' 
                : 'bg-emerald-600 border-emerald-950 text-white hover:bg-emerald-500 hover:-translate-y-1 active:translate-y-2 active:border-b-2 active:shadow-none'}`}
          >
            {isMastering ? (
              <div className="flex flex-col items-center gap-3">
                <span className="animate-pulse">Studio Rendering: {masterProgress}%</span>
                <div className="w-1/2 h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden ring-1 ring-white/5">
                  <div className="h-full bg-emerald-400 transition-all duration-500 ease-out shadow-[0_0_100px_#34d399]" style={{ width: `${masterProgress}%` }} />
                </div>
              </div>
            ) : (
              'Finalize & Master Episode'
            )}
            {!isMastering && <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />}
          </button>
        </div>
      )}
    </div>
  );
});

ScriptDisplay.displayName = 'ScriptDisplay';
