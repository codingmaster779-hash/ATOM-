import React, { useState, useEffect, useRef } from 'react';
import { Menu, PanelLeft, Sparkles, Brain, Radio, Camera, BookOpen, Code2 } from 'lucide-react';
import Sidebar from './Sidebar';
import ChatMessage from './ChatMessage';
import InputArea from './InputArea';
import CameraModal from './CameraModal';
import InstallGuide from './InstallGuide';
import ParticleBackground from './ParticleBackground';
import { generateResponse, speakText } from './geminiService';
import { Message, Role, AppMode, AppSettings, Attachment } from './types';
import { DEFAULT_SYSTEM_INSTRUCTION, MODE_CONFIG } from './constants';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('atom_settings');
    return saved ? JSON.parse(saved) : { 
      useTTS: false, 
      themeColor: 'cyan', 
      userName: 'User', 
      voice: 'Zephyr',
      background: 'void',
      fontSize: 'normal',
      showParticles: true
    };
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | undefined>(undefined);
  const [mode, setMode] = useState<AppMode>(AppMode.GENERAL);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('atom_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        p => setUserLocation({ latitude: p.coords.latitude, longitude: p.coords.longitude }), 
        () => console.warn("Location permission denied.")
      );
    }
  }, []);

  const handleSend = async (text: string, atts: Attachment[]) => {
    const userMsg: Message = { id: Date.now().toString(), role: Role.USER, text, attachments: atts, timestamp: Date.now() };
    setMessages(p => [...p, userMsg]);
    setIsLoading(true);

    try {
      const systemPrompt = `${DEFAULT_SYSTEM_INSTRUCTION}\nCurrent Mode: ${MODE_CONFIG[mode].prompt}`;
      const res = await generateResponse(text, atts, messages, systemPrompt, userLocation);
      
      const botMsg: Message = { 
        id: (Date.now()+1).toString(), 
        role: Role.MODEL, 
        text: res.text, 
        webSources: res.webSources, 
        mapSources: res.mapSources, 
        timestamp: Date.now() 
      };
      setMessages(p => [...p, botMsg]);
      if (settings.useTTS) speakText(res.text, settings.voice);
    } catch (err: any) {
      setMessages(p => [...p, { 
        id: Date.now().toString(), 
        role: Role.MODEL, 
        text: `Neural link error: ${err.message}`, 
        isError: true, 
        timestamp: Date.now() 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getBackgroundClass = () => {
    switch(settings.background) {
      case 'midnight': return 'bg-slate-950';
      case 'nebula': return 'bg-[#0f111a]';
      case 'obsidian': return 'bg-[#050505]';
      default: return 'bg-[#050505]';
    }
  };

  return (
    <div className={`flex h-screen ${getBackgroundClass()} text-white font-sans overflow-hidden transition-colors duration-700`}>
      <div className="noise-overlay" />
      {settings.showParticles && <ParticleBackground color={settings.themeColor} />}

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        currentMode={mode} 
        onModeChange={setMode}
        settings={settings} 
        onSettingsChange={setSettings}
        onClearHistory={() => setMessages([])}
        onLocatorClick={() => userLocation ? handleSend("Find interesting places near me.", []) : alert("Location access required.")}
        onCameraClick={() => setIsCameraOpen(true)}
        onHelpClick={() => setIsInstallOpen(true)}
      />

      <main className={`flex-1 flex flex-col h-full relative transition-all duration-300 ease-in-out ${isSidebarOpen ? 'lg:ml-72' : 'ml-0'}`}>
        <header className="h-16 flex items-center justify-between px-4 md:px-8 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(p => !p)} className="p-2 text-gray-500 hover:text-white bg-white/5 rounded-lg">
              <PanelLeft size={20} />
            </button>
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-widest text-white uppercase font-mono">Atom Neural Link</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-tighter">Status: Synchronized</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] text-${settings.themeColor}-400 bg-current animate-pulse`} />
             <span className="text-[10px] font-mono text-gray-500 hidden sm:block uppercase">Modality: Multimodal-V3</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto flex flex-col gap-8 min-h-full">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
                <Brain className={`w-20 h-20 text-${settings.themeColor}-400 mb-6 drop-shadow-[0_0_20px_rgba(0,0,0,0.5)]`} />
                <h1 className="text-5xl font-black tracking-tighter mb-4">ATOM <span className={`text-${settings.themeColor}-400`}>AI</span></h1>
                <p className="text-gray-500 max-w-sm font-light text-lg">Next-generation search grounded in real-time data.</p>
                <div className="mt-12 grid grid-cols-2 gap-4 w-full max-w-lg">
                  <button onClick={() => handleSend("What's trending in technology today?", [])} className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all text-xs font-mono uppercase tracking-widest text-gray-400">Trend Analysis</button>
                  <button onClick={() => handleSend("Explain quantum computing like I'm five.", [])} className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all text-xs font-mono uppercase tracking-widest text-gray-400">Deep Knowledge</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-8">
                {messages.map(m => <ChatMessage key={m.id} message={m} accentColor={settings.themeColor} />)}
                {isLoading && (
                  <div className="flex items-center gap-3 text-gray-500 text-xs ml-4 animate-pulse bg-white/5 w-fit px-5 py-3 rounded-2xl border border-white/5 font-mono">
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{animationDelay: '0s'}} />
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
                      <div className="w-1 h-1 bg-current rounded-full animate-bounce" style={{animationDelay: '0.4s'}} />
                    </div>
                    Processing Neural Path...
                  </div>
                )}
                <div ref={messagesEndRef} className="h-20" />
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 p-6 z-40 bg-gradient-to-t from-[#050505] via-[#050505]/90 to-transparent">
          <InputArea onSendMessage={handleSend} isLoading={isLoading} onCameraClick={() => setIsCameraOpen(true)} accentColor={settings.themeColor} />
        </div>
      </main>

      <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onCapture={(b64) => handleSend("Analyze this visual data.", [{data:b64, mimeType:'image/png'}])} currentVoice={settings.voice} />
      <InstallGuide isOpen={isInstallOpen} onClose={() => setIsInstallOpen(false)} />
    </div>
  );
}
export default App;