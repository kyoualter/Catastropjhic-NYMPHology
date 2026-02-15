
import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Chat, Content, Part } from "@google/genai";
import { Header } from './components/Header';
import { ScriptInput } from './components/ScriptInput';
import { ScriptDisplay } from './components/ScriptDisplay';
import { ErrorMessage } from './components/ErrorMessage';
import { CallInSection } from './components/CallInSection';
import { ImageUpload } from './components/ImageUpload';
import { ChartAnalysisSection } from './components/ChartAnalysisSection';
import { SessionManager } from './components/SessionManager';
import { DeepDiveSection } from './components/DeepDiveSection';
import { startInitialScriptAndChatSession, sendMessageToChat, restoreChatSession, generateSpeech } from './services/geminiService';
import type { ConversationEntry } from './types';
import { ALL_HOSTS, DEFAULT_EXEGESIS_TEXT, getInitialScriptGenerationPrompt, getSelfHelpScriptGenerationPrompt, getJustChattingPrompt, getDeepDivePrompt, getResurrectionPrompt, DEFAULT_SELF_HELP_QUESTION, DEFAULT_JUST_CHATTING_TOPIC, HOST_LIST } from './constants';
import { encodeWAV, encodeMP3, decodeBase64ToPCM } from './utils/audioUtils';

type SavedSession = {
  conversation: ConversationEntry[];
  selectedHosts: string[];
  exegesisText: string;
  selfHelpQuestion: string;
  justChattingTopic: string;
  resurrectionText: string;
  initialSessionType: 'exegesis' | 'selfHelp' | 'justChatting' | 'deepDive' | 'resurrection';
};

const SESSION_STORAGE_KEY = 'catastrophicNymphologySession';

const App: React.FC = () => {
  const [textToAnalyze, setTextToAnalyze] = useState<string>(DEFAULT_EXEGESIS_TEXT);
  const [selfHelpQuestion, setSelfHelpQuestion] = useState<string>(DEFAULT_SELF_HELP_QUESTION);
  const [justChattingTopic, setJustChattingTopic] = useState<string>(DEFAULT_JUST_CHATTING_TOPIC);
  const [resurrectionText, setResurrectionText] = useState<string>('');
  
  const [selectedHosts, setSelectedHosts] = useState<string[]>(['Zero Two', 'Anna', 'Haruhi Suzumiya']);
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMastering, setIsMastering] = useState<boolean>(false);
  const [masterProgress, setMasterProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const [callInText, setCallInText] = useState<string>('');
  const [isCallingIn, setIsCallingIn] = useState<boolean>(false);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState<boolean>(false);
  const [isAnalyzingChart, setIsAnalyzingChart] = useState<boolean>(false);
  
  const [activeTab, setActiveTab] = useState<'exegesis' | 'selfHelp' | 'justChatting' | 'resurrection'>('justChatting');
  const [initialSessionType, setInitialSessionType] = useState<'exegesis' | 'selfHelp' | 'justChatting' | 'deepDive' | 'resurrection' | null>(null);
  const [hasSavedSession, setHasSavedSession] = useState<boolean>(false);

  const chatInstanceRef = useRef<Chat | null>(null);
  const scriptDisplayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) setHasSavedSession(true);
  }, []);

  const handleHostSelectionChange = (hostName: string, isSelected: boolean) => {
    setSelectedHosts(prev => {
        const newSelection = new Set(prev);
        if (isSelected) newSelection.add(hostName);
        else newSelection.delete(hostName);
        const orderedSelection = [...prev];
        if (isSelected && !orderedSelection.includes(hostName)) {
            orderedSelection.push(hostName);
        } else if (!isSelected) {
            const index = orderedSelection.indexOf(hostName);
            if (index > -1) orderedSelection.splice(index, 1);
        }
        return orderedSelection;
    });
  };

  const handleGenerateScript = useCallback(async () => {
    const type = activeTab;
    if (selectedHosts.length === 0) {
        setError("Please designate at least one theologian.");
        return;
    }
    
    let initialPrompt = '';
    if (type === 'exegesis') initialPrompt = getInitialScriptGenerationPrompt(textToAnalyze, selectedHosts);
    else if (type === 'selfHelp') initialPrompt = getSelfHelpScriptGenerationPrompt(selfHelpQuestion, selectedHosts);
    else if (type === 'resurrection') initialPrompt = getResurrectionPrompt(resurrectionText, selectedHosts);
    else initialPrompt = getJustChattingPrompt(justChattingTopic, selectedHosts);

    setIsLoading(true);
    setError(null);
    setConversation([]);
    chatInstanceRef.current = null;
    setInitialSessionType(type);

    try {
      const { chat, initialScript } = await startInitialScriptAndChatSession(initialPrompt, selectedHosts);
      chatInstanceRef.current = chat;
      
      setConversation([{ id: Date.now().toString(), source: 'model', text: initialScript }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Metabolism failed');
      setInitialSessionType(null);
    } finally {
      setIsLoading(false);
    }
  }, [selectedHosts, activeTab, textToAnalyze, selfHelpQuestion, justChattingTopic, resurrectionText]);

  const handleDeepDive = useCallback(async (file: File) => {
    if (selectedHosts.length === 0) {
        setError("Please designate hostesses first.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setConversation([]);
    setInitialSessionType('deepDive');

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const prompt = getDeepDivePrompt(selectedHosts);

      try {
        const { chat, initialScript } = await startInitialScriptAndChatSession(prompt, selectedHosts, {
            data: base64Data,
            mimeType: 'application/pdf'
        });
        chatInstanceRef.current = chat;
        setConversation([{ id: Date.now().toString(), source: 'model', text: initialScript }]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Deep dive metabolism failed');
        setInitialSessionType(null);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }, [selectedHosts]);

  const handleCallIn = useCallback(async () => {
    if (!callInText.trim() || !chatInstanceRef.current) return;
    setIsCallingIn(true);
    const userMessageEntry: ConversationEntry = { id: `${Date.now()}-user-text`, source: 'user-text', text: callInText, rawPrompt: callInText };
    setConversation(prev => [...prev, userMessageEntry]);
    const continuityPrompt = `[LIVE CONFESSION INTERRUPTION]: "${callInText}"`;
    setCallInText(''); 
    try {
      const hostResponse = await sendMessageToChat(chatInstanceRef.current, continuityPrompt);
      setConversation(prev => [...prev, { id: `${Date.now()}-model`, source: 'model', text: hostResponse }]);
    } catch (err) {
      setError('Liturgy interrupted unexpectedly');
    } finally {
      setIsCallingIn(false);
    }
  }, [callInText]);

  const handleImageAnalysis = useCallback(async (file: File, caption?: string) => {
    if (!chatInstanceRef.current) return;
    setIsAnalyzingImage(true);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const prompt = `[ICONOGRAPHIC OFFERING]: ${caption || "Analyze the aesthetics of this emanation."}`;
      
      const userEntry: ConversationEntry = {
        id: `${Date.now()}-user-image`,
        source: 'user-image',
        text: caption,
        imageData: reader.result as string,
        imageMimeType: file.type,
        rawPrompt: prompt
      };
      setConversation(prev => [...prev, userEntry]);

      try {
        const parts: Part[] = [
          { text: prompt },
          { inlineData: { data: base64Data, mimeType: file.type } }
        ];
        const hostResponse = await sendMessageToChat(chatInstanceRef.current!, parts);
        setConversation(prev => [...prev, { id: `${Date.now()}-model`, source: 'model', text: hostResponse }]);
      } catch (err) {
        setError('Aesthetic metabolism failed');
      } finally {
        setIsAnalyzingImage(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleChartAnalysis = useCallback(async (file: File, question?: string) => {
    if (!chatInstanceRef.current) return;
    setIsAnalyzingChart(true);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const prompt = `[COSMIC ANATOMY SCAN]: Perform a speculative exegesis on the planetary aspects within this signal. If data is incomplete or low-fidelity, use approximate astrology to triangulate the missing cosmic coordinates. Inquiry: ${question || "Dismantle the cosmic anatomy of this seeker."}`;
      
      const userEntry: ConversationEntry = {
        id: `${Date.now()}-user-chart`,
        source: 'user-chart-request',
        text: question,
        imageData: reader.result as string,
        imageMimeType: file.type,
        rawPrompt: prompt
      };
      setConversation(prev => [...prev, userEntry]);

      try {
        const parts: Part[] = [
          { text: prompt },
          { inlineData: { data: base64Data, mimeType: file.type } }
        ];
        const hostResponse = await sendMessageToChat(chatInstanceRef.current!, parts);
        setConversation(prev => [...prev, { id: `${Date.now()}-model`, source: 'model', text: hostResponse }]);
      } catch (err) {
        setError('Cosmic exegesis failed');
      } finally {
        setIsAnalyzingChart(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleExportAudio = async (format: 'wav' | 'mp3') => {
    if (conversation.length === 0 || isMastering) return;
    
    const segments: { speaker: string; text: string }[] = [];
    conversation.forEach(entry => {
      if (entry.source === 'model' && entry.text) {
        entry.text.split('\n').forEach(line => {
          const match = line.match(/^\s*(\*\*?|)([\w\s."()✨🎙]+?)\1\s*:\s*(.*)/i);
          if (match) {
            segments.push({ speaker: match[2].trim(), text: match[3].trim() });
          }
        });
      } else if (entry.source === 'user-text' && entry.text) {
        segments.push({ speaker: 'Caller', text: entry.text });
      }
    });

    if (segments.length === 0) {
      setError("No liturgy to master.");
      return;
    }

    setIsMastering(true);
    setMasterProgress(0);
    setError(null);
    const allPCMs: Int16Array[] = [];

    try {
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        const host = ALL_HOSTS[seg.speaker] || { voice: 'Zephyr', acting: 'Say naturally' };
        const b64 = await generateSpeech(seg.text, host.voice, host.acting);
        allPCMs.push(decodeBase64ToPCM(b64));
        setMasterProgress(Math.round(((i + 1) / segments.length) * 100));
        await new Promise(r => setTimeout(r, 100));
      }

      const totalLen = allPCMs.reduce((acc, cur) => acc + cur.length, 0);
      const masteredPCM = new Int16Array(totalLen);
      let offset = 0;
      for (const pcm of allPCMs) {
        masteredPCM.set(pcm, offset);
        offset += pcm.length;
      }

      const audioBlob = format === 'mp3' 
        ? await encodeMP3(masteredPCM, 24000)
        : encodeWAV(masteredPCM, 24000);

      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Catastrophic_Nymphology_Episode_${Date.now()}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError("Divine mastering failed. API refusal.");
    } finally {
      setIsMastering(false);
      setMasterProgress(0);
    }
  };

  const handleSaveSession = useCallback(() => {
    if (conversation.length === 0) return;
    const session: SavedSession = {
      conversation,
      selectedHosts,
      exegesisText: textToAnalyze,
      selfHelpQuestion,
      justChattingTopic,
      resurrectionText,
      initialSessionType: initialSessionType || 'justChatting'
    };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    setHasSavedSession(true);
  }, [conversation, selectedHosts, textToAnalyze, selfHelpQuestion, justChattingTopic, resurrectionText, initialSessionType]);

  const handleLoadSession = useCallback(async () => {
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!saved) return;
    const session: SavedSession = JSON.parse(saved);
    
    setConversation(session.conversation);
    setSelectedHosts(session.selectedHosts);
    setTextToAnalyze(session.exegesisText);
    setSelfHelpQuestion(session.selfHelpQuestion);
    setJustChattingTopic(session.justChattingTopic);
    setResurrectionText(session.resurrectionText || '');
    setInitialSessionType(session.initialSessionType);

    const history: Content[] = [];
    session.conversation.forEach(entry => {
      if (entry.source === 'model' && entry.text) {
        history.push({ role: 'model', parts: [{ text: entry.text }] });
      } else if (entry.source === 'user-text' && entry.rawPrompt) {
        history.push({ role: 'user', parts: [{ text: entry.rawPrompt }] });
      }
    });

    try {
      chatInstanceRef.current = await restoreChatSession(session.selectedHosts, history);
    } catch (err) {
      setError("Fidelity to session failed, but scripture remains.");
    }
  }, []);

  const handleDeleteSaved = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setHasSavedSession(false);
  }, []);

  const handleDownloadTranscript = useCallback(() => {
    if (conversation.length === 0) return;
    let transcript = `Catastrophic Nymphology Studio Transcript\n`;
    transcript += `Theology of Desire Session: ${new Date().toLocaleString()}\n`;
    transcript += `Theologians: ${selectedHosts.join(', ')}\n\n`;

    conversation.forEach(entry => {
      if (entry.source === 'model') transcript += `${entry.text}\n\n`;
      else if (entry.source === 'user-text') transcript += `SEEKER: ${entry.text}\n\n`;
      else if (entry.source === 'user-image') transcript += `[ICONOGRAPHIC OFFERING]: ${entry.text || 'No caption'}\n\n`;
      else if (entry.source === 'user-chart-request') transcript += `[COSMIC ANATOMY]: ${entry.text || 'No question'}\n\n`;
    });

    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Catastrophic_Nymphology_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [conversation, selectedHosts]);

  const hasActiveSession = !!chatInstanceRef.current && conversation.length > 0;
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-gray-100 font-sans items-center p-4 sm:p-8 selection:bg-pink-500 selection:text-white pb-24">
      <Header />
      
      {isMastering && (
        <div className="fixed top-0 left-0 w-full h-1 z-[200] bg-gray-800">
          <div 
            className="h-full bg-emerald-500 shadow-[0_0_15px_#10b981] transition-all duration-300"
            style={{ width: `${masterProgress}%` }}
          />
        </div>
      )}

      {!hasActiveSession && (
        <>
            <ScriptInput
                exegesisText={textToAnalyze}
                setExegesisText={setTextToAnalyze}
                selfHelpQuestion={selfHelpQuestion}
                setSelfHelpQuestion={setSelfHelpQuestion}
                justChattingTopic={justChattingTopic}
                setJustChattingTopic={setJustChattingTopic}
                resurrectionText={resurrectionText}
                setResurrectionText={setResurrectionText}
                onGenerate={handleGenerateScript}
                isLoading={isLoading}
                selectedHosts={selectedHosts}
                allHostNames={HOST_LIST}
                onHostChange={handleHostSelectionChange}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />
            <DeepDiveSection onDeepDiveSubmit={handleDeepDive} isLoading={isLoading} />
        </>
      )}

      {error && <ErrorMessage message={error} />}

      {hasActiveSession && (
          <SessionManager 
            onSave={handleSaveSession}
            onLoad={handleLoadSession}
            onReset={() => { if(confirm("Purge live liturgy?")) { setConversation([]); chatInstanceRef.current = null; setInitialSessionType(null); } }}
            onDeleteSaved={handleDeleteSaved}
            onDownload={handleDownloadTranscript}
            isSessionActive={hasActiveSession}
            hasSavedSession={hasSavedSession}
          />
      )}
      
      {conversation.length > 0 && (
        <ScriptDisplay 
          conversation={conversation} 
          ref={scriptDisplayRef} 
          onDownload={handleDownloadTranscript}
          onMasterAudio={() => handleExportAudio('mp3')}
          isMastering={isMastering}
          masterProgress={masterProgress}
        />
      )}

      {hasActiveSession && !isLoading && (
        <div className="flex flex-col items-center w-full space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-4xl">
              <ImageUpload 
                onImageSubmit={handleImageAnalysis} 
                isLoading={isAnalyzingImage} 
                chatActive={hasActiveSession} 
              />
              <ChartAnalysisSection 
                onChartSubmit={handleChartAnalysis} 
                isLoading={isAnalyzingChart} 
                chatActive={hasActiveSession} 
              />
            </div>
            
            <CallInSection
              callInText={callInText}
              setCallInText={setCallInText}
              onSendCallIn={handleCallIn}
              isLoading={isCallingIn}
            />
        </div>
      )}

      <footer className="mt-12 text-center text-gray-600 text-[10px] font-black uppercase tracking-[0.2em] opacity-50">
        <p>&copy; {new Date().getFullYear()} Catastrophic Nymphology Studio.</p>
        <p>Mastered via <strong>Gemini 2.5 Flash Native Audio</strong>.</p>
      </footer>
    </div>
  );
};

export default App;
