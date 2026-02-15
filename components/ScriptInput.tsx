
import React, { useState } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { HostBiosModal } from './HostBiosModal';
import { RANDOM_CHAT_TOPICS } from '../constants';

interface ScriptInputProps {
  exegesisText: string;
  setExegesisText: (text: string) => void;
  selfHelpQuestion: string;
  setSelfHelpQuestion: (text: string) => void;
  justChattingTopic: string;
  setJustChattingTopic: (text: string) => void;
  resurrectionText: string;
  setResurrectionText: (text: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  selectedHosts: string[];
  allHostNames: string[];
  onHostChange: (hostName: string, isSelected: boolean) => void;
  activeTab: 'exegesis' | 'selfHelp' | 'justChatting' | 'resurrection';
  setActiveTab: (tab: 'exegesis' | 'selfHelp' | 'justChatting' | 'resurrection') => void;
}

type TabType = 'exegesis' | 'selfHelp' | 'justChatting' | 'resurrection';

export const ScriptInput: React.FC<ScriptInputProps> = ({
  exegesisText,
  setExegesisText,
  selfHelpQuestion,
  setSelfHelpQuestion,
  justChattingTopic,
  setJustChattingTopic,
  resurrectionText,
  setResurrectionText,
  onGenerate,
  isLoading,
  selectedHosts,
  allHostNames,
  onHostChange,
  activeTab,
  setActiveTab,
}) => {
  const [isBiosOpen, setIsBiosOpen] = useState(false);

  const handleGenerate = () => {
    if (isLoading) return;
    const text = activeTab === 'exegesis' 
        ? exegesisText 
        : activeTab === 'selfHelp' 
            ? selfHelpQuestion 
            : activeTab === 'resurrection'
                ? resurrectionText
                : 'chat';
    
    if (text.trim() && selectedHosts.length > 0) {
      onGenerate();
    }
  };

  const isButtonDisabled = isLoading || 
    (activeTab === 'exegesis' && !exegesisText.trim()) || 
    (activeTab === 'selfHelp' && !selfHelpQuestion.trim()) || 
    (activeTab === 'resurrection' && !resurrectionText.trim()) ||
    selectedHosts.length === 0;

  const getTabClass = (tabName: TabType) => {
    const baseClass = "px-10 py-5 text-[12px] font-black transition-all duration-300 focus:outline-none rounded-t-3xl border-t border-l border-r uppercase tracking-[0.2em]";
    
    if (activeTab === tabName) {
      let activeColor = "text-pink-500";
      if (tabName === 'selfHelp') activeColor = "text-sky-400";
      if (tabName === 'justChatting') activeColor = "text-emerald-400";
      if (tabName === 'resurrection') activeColor = "text-amber-500";
      
      return `${baseClass} bg-black border-white/10 ${activeColor} shadow-[0_-10px_40px_rgba(0,0,0,0.6)] z-10`;
    }
    return `${baseClass} bg-gray-900 border-transparent text-gray-500 hover:text-gray-200 hover:bg-gray-800/50`;
  };
  
  const TabContent = () => {
    const inputClasses = "w-full h-52 p-8 bg-black/40 text-white border-2 border-white/5 rounded-[2rem] focus:ring-8 focus:ring-white/5 focus:border-white/20 outline-none resize-none shadow-2xl text-xl font-medium placeholder:text-gray-700 transition-all leading-relaxed antialiased backdrop-blur-sm";
    
    if (activeTab === 'justChatting') {
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <label htmlFor="topic-input" className="text-[13px] font-black text-emerald-400/80 uppercase tracking-[0.4em]">
                Liturgy Subject
              </label>
              <button
                  onClick={() => {
                      const random = RANDOM_CHAT_TOPICS[Math.floor(Math.random() * RANDOM_CHAT_TOPICS.length)];
                      setJustChattingTopic(random);
                  }}
                  disabled={isLoading}
                  className="text-[10px] font-black text-emerald-200 hover:text-white hover:bg-emerald-600 transition-all uppercase tracking-widest border border-emerald-500/20 px-4 py-2 rounded-xl bg-emerald-950/20"
              >
                  Summon Topic 🎲
              </button>
            </div>
            <textarea
              id="topic-input"
              value={justChattingTopic}
              onChange={(e) => setJustChattingTopic(e.target.value)}
              placeholder="Expose a theme for narration..."
              className={inputClasses}
              disabled={isLoading}
            />
          </div>
        );
      }

    if (activeTab === 'exegesis') {
      return (
        <div className="space-y-6">
          <label htmlFor="text-input" className="text-[13px] font-black text-pink-500/80 uppercase tracking-[0.4em] px-2">
            Metabolic Scripture
          </label>
          <textarea
            id="text-input"
            value={exegesisText}
            onChange={(e) => setExegesisText(e.target.value)}
            placeholder="Paste raw text or fragments for deconstruction..."
            className={inputClasses}
            disabled={isLoading}
          />
        </div>
      );
    }
    
    if (activeTab === 'selfHelp') {
      return (
        <div className="space-y-6">
          <label htmlFor="self-help-input" className="text-[13px] font-black text-sky-400/80 uppercase tracking-[0.4em] px-2">
            Confessional Inquiry
          </label>
          <textarea
            id="self-help-input"
            value={selfHelpQuestion}
            onChange={(e) => setSelfHelpQuestion(e.target.value)}
            placeholder="Confess a structural wound or seek advice..."
            className={inputClasses}
            disabled={isLoading}
          />
        </div>
      );
    }

    if (activeTab === 'resurrection') {
        return (
          <div className="space-y-6">
            <label htmlFor="resurrection-input" className="text-[13px] font-black text-amber-500/80 uppercase tracking-[0.4em] px-2">
              Liturgy Resurrection (Past Scripts)
            </label>
            <textarea
              id="resurrection-input"
              value={resurrectionText}
              onChange={(e) => setResurrectionText(e.target.value)}
              placeholder="Paste a past transcript to continue the metabolic Event. If new theologians are selected, they will enter the studio circle..."
              className={`${inputClasses} border-amber-500/10 focus:border-amber-500/40 focus:ring-amber-500/10`}
              disabled={isLoading}
            />
          </div>
        );
      }

    return null;
  };

  const getButtonStyles = () => {
    if (activeTab === 'resurrection') return "bg-amber-600 hover:bg-amber-500 border-amber-950 shadow-amber-900/20";
    if (activeTab === 'selfHelp') return "bg-sky-600 hover:bg-sky-500 border-sky-950";
    if (activeTab === 'justChatting') return "bg-emerald-600 hover:bg-emerald-500 border-emerald-950";
    return "bg-pink-600 hover:bg-pink-500 border-pink-950";
  };

  return (
    <div className="w-full max-w-4xl mb-16">
      <HostBiosModal isOpen={isBiosOpen} onClose={() => setIsBiosOpen(false)} />
      
      <div className="flex -mb-px overflow-x-auto scrollbar-hide gap-1 px-4">
        <button className={getTabClass('justChatting')} onClick={() => setActiveTab('justChatting')}>
          Vibe
        </button>
        <button className={getTabClass('exegesis')} onClick={() => setActiveTab('exegesis')}>
          Exegesis
        </button>
        <button className={getTabClass('selfHelp')} onClick={() => setActiveTab('selfHelp')}>
          Confess
        </button>
        <button className={getTabClass('resurrection')} onClick={() => setActiveTab('resurrection')}>
          Resurrection
        </button>
      </div>

      <div className="w-full bg-black p-8 sm:p-12 rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] ring-1 ring-white/10 border-t border-white/5 relative z-0">
        <TabContent />
        
        <div className="mt-12 pt-10 border-t border-white/5">
            <div className="flex items-center justify-between mb-10 px-2">
                <div className="flex flex-col">
                  <label className="text-[13px] font-black text-white/40 uppercase tracking-[0.4em]">
                    Theologian Protocol
                  </label>
                  <span className="text-[11px] text-gray-500 font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-gray-600 rounded-full" />
                    Sovereignty follows selection order
                  </span>
                </div>
                <button 
                    onClick={() => setIsBiosOpen(true)}
                    className="text-[11px] font-black text-sky-200 hover:text-white hover:bg-sky-600 uppercase tracking-widest border border-sky-500/20 px-6 py-2.5 rounded-2xl bg-sky-950/20 transition-all"
                >
                    Bios
                </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-10 px-2">
                {allHostNames.map(hostName => {
                  const isSovereign = selectedHosts.indexOf(hostName) === 0;
                  const isSelected = selectedHosts.includes(hostName);
                  return (
                    <label key={hostName} className={`flex items-center gap-5 cursor-pointer group py-2 px-3 rounded-2xl transition-all ${isSelected ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'}`}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => onHostChange(hostName, e.target.checked)}
                            className="h-7 w-7 rounded-xl border-2 border-white/10 bg-black text-pink-500 focus:ring-offset-black focus:ring-pink-500/50 disabled:opacity-30 cursor-pointer"
                            disabled={isLoading}
                          />
                        </div>
                        <span className={`text-[17px] tracking-tight transition-colors antialiased ${isSovereign ? 'text-pink-400 font-black italic' : isSelected ? 'text-white font-bold' : 'text-gray-500 group-hover:text-gray-300'}`}>
                            {hostName} {isSovereign && '👑'}
                        </span>
                    </label>
                  );
                })}
            </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isButtonDisabled}
          className={`mt-16 w-full ${getButtonStyles()} disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-900 disabled:cursor-not-allowed text-white font-black py-7 px-10 rounded-[2rem] shadow-2xl transition-all duration-500 transform hover:-translate-y-1 active:translate-y-2 uppercase tracking-[0.5em] text-[13px] flex items-center justify-center border-b-[10px]`}
        >
          {isLoading ? (
            <div className="flex items-center gap-6">
              <LoadingSpinner />
              <span className="animate-pulse">Metabolizing Revelation...</span>
            </div>
          ) : (
            activeTab === 'resurrection' ? 'Resurrect Session' : 'Initiate Session'
          )}
        </button>
      </div>
    </div>
  );
};
