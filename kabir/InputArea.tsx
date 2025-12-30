import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Camera, X, Loader2, StopCircle, Sparkles, Globe } from 'lucide-react';
import { Attachment } from './types';

interface InputAreaProps { 
  onSendMessage: (text: string, attachments: Attachment[]) => void; 
  isLoading: boolean; 
  onCameraClick: () => void; 
  accentColor: string; 
}

const colorMaps: Record<string, any> = {
  cyan: { ring: 'focus-within:ring-cyan-500/50', btn: 'bg-cyan-600 hover:bg-cyan-500', text: 'text-cyan-400', shadow: 'shadow-cyan-500/20' },
  purple: { ring: 'focus-within:ring-purple-500/50', btn: 'bg-purple-600 hover:bg-purple-500', text: 'text-purple-400', shadow: 'shadow-purple-500/20' },
  emerald: { ring: 'focus-within:ring-emerald-500/50', btn: 'bg-emerald-600 hover:bg-emerald-500', text: 'text-emerald-400', shadow: 'shadow-emerald-500/20' },
  rose: { ring: 'focus-within:ring-rose-500/50', btn: 'bg-rose-600 hover:bg-rose-500', text: 'text-rose-400', shadow: 'shadow-rose-500/20' }
};

const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading, onCameraClick, accentColor }) => {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const colors = colorMaps[accentColor] || colorMaps.cyan;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [text]);

  const handleSend = () => { 
    if ((!text.trim() && attachments.length === 0) || isLoading) return; 
    onSendMessage(text, attachments); 
    setText(''); 
    setAttachments([]); 
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => setAttachments(prev => [...prev, { data: (reader.result as string).split(',')[1], mimeType: file.type || 'text/plain', name: file.name }]);
        reader.readAsDataURL(file);
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 relative z-30">
      {/* Attachment Chips */}
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-3 overflow-x-auto pb-2 scrollbar-hide">
          {attachments.map((att, idx) => (
            <div key={idx} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 shrink-0 animate-fade-in">
              <span className="text-[10px] text-gray-400 font-mono truncate max-w-[100px]">{att.name}</span>
              <button onClick={() => setAttachments(p => p.filter((_, i) => i !== idx))} className="text-gray-500 hover:text-white"><X size={12} /></button>
            </div>
          ))}
        </div>
      )}

      {/* Futuristic Search Container */}
      <div className={`relative transition-all duration-300 ring-1 border border-white/10 rounded-3xl bg-black/60 backdrop-blur-3xl shadow-2xl ${colors.ring}`}>
        <div className="flex items-end p-2 gap-2">
          
          <div className="flex gap-1">
            <button onClick={() => fileInputRef.current?.click()} className="p-3 text-gray-500 hover:text-white transition-colors">
              <Paperclip size={20} />
            </button>
            <button onClick={onCameraClick} className="p-3 text-gray-500 hover:text-white transition-colors hidden sm:block">
              <Camera size={20} />
            </button>
          </div>
          <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />

          <textarea 
            ref={textareaRef}
            value={text} 
            onChange={(e) => setText(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())} 
            placeholder="Ask Atom AI anything..." 
            rows={1} 
            className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none py-3 px-2 text-base leading-relaxed scrollbar-hide min-h-[48px]" 
          />
          
          <div className="flex gap-2 pr-1 pb-1">
             <button 
              onClick={handleSend} 
              disabled={isLoading || (!text.trim() && attachments.length === 0)} 
              className={`p-3.5 rounded-2xl transition-all shadow-lg flex items-center justify-center ${isLoading || (!text.trim() && attachments.length === 0) ? 'bg-white/5 text-gray-600' : `${colors.btn} ${colors.shadow} text-white hover:scale-105 active:scale-95`}`}
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            </button>
          </div>
        </div>

        {/* Neural Status Indicator */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-full flex justify-center items-center gap-4 opacity-30">
          <div className="flex items-center gap-1">
            <Globe size={10} className={colors.text} />
            <span className="text-[9px] font-mono tracking-widest uppercase">Search Grounding: Active</span>
          </div>
          <div className="flex items-center gap-1">
            <Sparkles size={10} className={colors.text} />
            <span className="text-[9px] font-mono tracking-widest uppercase">Core v3.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default InputArea;