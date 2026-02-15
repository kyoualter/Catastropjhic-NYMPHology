
import React from 'react';
import { ALL_HOSTS } from '../constants';

interface HostBiosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HostBiosModal: React.FC<HostBiosModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const getSpeakerColor = (name: string) => {
    if (name.startsWith('Ryo')) return 'border-sky-500/50 text-sky-400 bg-sky-950/10';
    if (name.startsWith('Kita Ikuyo')) return 'border-rose-500/50 text-rose-400 bg-rose-950/10';
    if (name.startsWith('Anna')) return 'border-indigo-500/50 text-indigo-400 bg-indigo-950/10';
    if (name.startsWith('Utaha Kasumigaoka')) return 'border-emerald-500/50 text-emerald-400 bg-emerald-950/10';
    if (name.startsWith('Shinka Nibutani')) return 'border-pink-500/50 text-pink-400 bg-pink-950/10';
    if (name.startsWith('Marin Kitagawa')) return 'border-amber-500/50 text-amber-400 bg-amber-950/10';
    if (name.startsWith('Aoba Suzukaze')) return 'border-lime-500/50 text-lime-400 bg-lime-950/10';
    if (name.startsWith('Zero Two')) return 'border-red-600/60 text-red-400 bg-red-950/20 shadow-[0_0_20px_rgba(220,38,38,0.3)]';
    if (name.startsWith('Haruhi Suzumiya')) return 'border-yellow-500/50 text-yellow-300 bg-yellow-950/20';
    if (name.startsWith('Homura Akemi')) return 'border-purple-900/50 text-purple-400 bg-purple-950/20';
    return 'border-gray-500/50 text-gray-400 bg-gray-950/10';
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-xl">
      <div className="bg-black border border-white/10 rounded-[3rem] w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_120px_rgba(0,0,0,1)] relative">
        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-30" />
        
        <div className="p-10 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
          <div>
            <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Theologian Bios</h2>
            <p className="text-[12px] text-pink-500 font-black uppercase tracking-[0.5em] mt-3 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-pink-500" />
              Sovereign Directives & Libidinal Profiles
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-4 hover:bg-white/10 rounded-full text-white transition-all border border-white/10 hover:border-white/20"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sm:p-12 custom-scrollbar space-y-12 bg-[radial-gradient(circle_at_top_right,_rgba(236,72,153,0.03)_0%,_transparent_50%)]">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
            {Object.entries(ALL_HOSTS).map(([name, data]) => (
              <div key={name} className={`backdrop-blur-md border-l-4 rounded-[2rem] p-8 transition-all duration-500 hover:bg-white/[0.02] ring-1 ring-white/5 ${getSpeakerColor(name)}`}>
                <div className="flex justify-between items-end mb-8">
                  <h3 className="text-3xl font-black uppercase tracking-tighter italic text-white">{name}</h3>
                  <span className="text-[11px] bg-black/40 px-4 py-1.5 rounded-full border border-current font-black tracking-widest opacity-80">
                    {data.voice}
                  </span>
                </div>
                
                <div className="space-y-8">
                  <div>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] block mb-3">Narrative Directive</span>
                    <p className="text-[18px] text-gray-100 italic leading-relaxed bg-black/40 p-6 rounded-2xl border border-white/5 shadow-inner font-medium antialiased">
                      "{data.acting}"
                    </p>
                  </div>
                  
                  <div>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] block mb-3">Ontological Profile</span>
                    <div className="text-[16px] text-gray-300 leading-relaxed whitespace-pre-wrap font-medium antialiased">
                      {data.description.split('\n').map((line, i) => {
                        const isTitle = line.includes('**');
                        const cleanLine = line.replace(/\*\*/g, '').replace(/^\s*\* /, '');
                        return (
                          <div key={i} className={isTitle ? 'mt-6 text-pink-500 font-black uppercase text-[12px] tracking-[0.2em]' : 'pl-5 border-l border-white/5 my-3 py-1 opacity-90'}>
                            {cleanLine}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 bg-black border-t border-white/5 text-center bg-white/[0.01]">
            <p className="text-[11px] text-gray-600 font-black uppercase tracking-[0.6em] flex items-center justify-center gap-4">
                <span>Metabolic Verification Protocol</span>
                <span className="h-1 w-1 rounded-full bg-gray-700" />
                <span>2024 Catastrophic Nymphology</span>
            </p>
        </div>
      </div>
    </div>
  );
};
