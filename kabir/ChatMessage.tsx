import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Role } from './types';
import { Bot, User, FileText, Globe, MapPin, ExternalLink, Cpu, Copy, Check, Terminal } from 'lucide-react';

interface ChatMessageProps { message: Message; accentColor: string; }

const colorSchemes: Record<string, any> = {
  cyan: { text: 'text-cyan-400', border: 'border-cyan-500/30', glow: 'shadow-cyan-500/20' },
  purple: { text: 'text-purple-400', border: 'border-purple-500/30', glow: 'shadow-purple-500/20' },
  emerald: { text: 'text-emerald-400', border: 'border-emerald-500/30', glow: 'shadow-emerald-500/20' },
  rose: { text: 'text-rose-400', border: 'border-rose-500/30', glow: 'shadow-rose-500/20' }
};

const CodeBlock = ({ children, className }: any) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'code';
  const codeText = String(children).replace(/\n$/, '');
  const handleCopy = () => { navigator.clipboard.writeText(codeText); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  
  return (
    <div className="my-6 rounded-2xl overflow-hidden border border-white/10 bg-[#0d0d0d] shadow-2xl">
      <div className="flex items-center justify-between px-5 py-2.5 bg-white/5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Terminal size={12} className="text-gray-500" />
          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">{language}</span>
        </div>
        <button onClick={handleCopy} className="text-gray-500 hover:text-white transition-colors">
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
        </button>
      </div>
      <div className="p-5 overflow-x-auto">
        <code className={`${className} font-mono text-sm text-gray-300 leading-relaxed`}>{children}</code>
      </div>
    </div>
  );
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message, accentColor }) => {
  const isUser = message.role === Role.USER;
  const colors = colorSchemes[accentColor] || colorSchemes.cyan;

  return (
    <div className={`flex w-full animate-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] gap-5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 border border-white/10 ${isUser ? 'bg-gray-800' : 'bg-black shadow-lg'}`}>
           {isUser ? <User size={20} className="text-gray-400" /> : <Bot size={24} className={`${colors.text}`} />}
        </div>
        
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 flex-1`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-2 ml-1 opacity-50">
              <span className={`text-[9px] font-mono ${colors.text} uppercase tracking-widest flex items-center gap-1.5`}><Cpu size={10} /> Neural Response</span>
              <span className="text-[9px] text-gray-500 font-mono">:: {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
          
          <div className={`relative px-6 py-5 rounded-3xl overflow-hidden w-full backdrop-blur-xl border ${isUser ? 'bg-white/5 border-white/10 text-white rounded-tr-sm' : 'bg-black/40 border-white/5 text-gray-100 rounded-tl-sm shadow-xl'}`}>
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex gap-2 mb-4 flex-wrap">
                {message.attachments.map((att, idx) => (
                  <div key={idx} className="rounded-xl overflow-hidden border border-white/10 bg-black/50 p-1">
                    {att.mimeType.startsWith('image/') ? (
                      <img src={`data:${att.mimeType};base64,${att.data}`} alt="attachment" className="h-40 w-auto object-cover rounded-lg" />
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-gray-300 h-12 px-4 font-mono"><FileText size={16} className="text-blue-400" /> <span>{att.name}</span></div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className={`prose prose-invert max-w-none leading-relaxed text-[15px] ${isUser ? 'text-gray-100' : 'text-gray-200'}`}>
              <ReactMarkdown 
                components={{ 
                  code(props) { 
                    const {children, className} = props; 
                    return className || String(children).includes('\n') ? <CodeBlock {...props} /> : <code className="bg-white/10 text-rose-300 px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>; 
                  } 
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>

            {message.webSources && message.webSources.length > 0 && (
              <div className="mt-8 pt-6 border-t border-white/5">
                <div className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-4 font-bold flex items-center gap-2 font-mono">
                  <Globe size={12} className={colors.text} /> Source Grounding
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {message.webSources.map((source, idx) => (
                    <a key={idx} href={source.uri} target="_blank" rel="noreferrer" className="text-xs bg-white/5 text-gray-400 border border-white/5 p-4 rounded-2xl flex items-center justify-between hover:bg-white/10 hover:text-white transition-all group">
                      <span className="truncate flex-1 mr-3">{source.title}</span> 
                      <ExternalLink size={12} className="opacity-30 group-hover:opacity-100 transition-opacity" />
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            {message.mapSources && message.mapSources.length > 0 && (
               <div className="mt-4 grid grid-cols-1 gap-2">
                 {message.mapSources.map((map, idx) => (
                   <a key={idx} href={map.uri} target="_blank" rel="noreferrer" className="text-xs bg-red-500/5 text-red-200 border border-red-500/10 p-3 rounded-xl flex items-center justify-between hover:bg-red-500/10 transition-all">
                     <span className="flex items-center gap-2"><MapPin size={14} /> {map.title}</span>
                     <ExternalLink size={12} />
                   </a>
                 ))}
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChatMessage;