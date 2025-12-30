import React, { useState } from 'react';
import { Fingerprint, Copy, ArrowRight, ShieldCheck, Lock, Check } from 'lucide-react';

interface Props { onVerified: (key: string) => void; }
const PUBLIC_ACCESS_KEY = process.env.API_KEY_PRIMARY || "API_KEY_REQUIRED";

const HumanCheck: React.FC<Props> = ({ onVerified }) => {
  const [inputKey, setInputKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = () => { navigator.clipboard.writeText(PUBLIC_ACCESS_KEY); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const handleVerify = () => {
    if (!inputKey.trim()) { setError("Please enter the access key."); return; }
    if (!inputKey.startsWith('AIza')) { setError("Invalid format."); return; }
    onVerified(inputKey.trim());
  };

  return (
    <div className="h-screen w-full bg-[#050505] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <Fingerprint className="w-16 h-16 text-blue-400 mb-4" />
          <h1 className="text-2xl font-bold text-white">Identity Check</h1>
          <p className="text-gray-400 text-sm mt-2">Verification required for Neural Core access.</p>
        </div>
        <div className="space-y-6">
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest block mb-2"><Lock className="w-3 h-3 inline mr-1" /> Public Key</span>
            <div className="flex gap-2">
              <code className="flex-1 bg-black/50 p-3 rounded-lg text-cyan-400 font-mono text-xs break-all border border-white/5">{PUBLIC_ACCESS_KEY}</code>
              <button onClick={handleCopy} className="p-3 bg-white/5 rounded-lg border border-white/5">{copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}</button>
            </div>
          </div>
          <div className="space-y-2">
             <input type="text" value={inputKey} onChange={(e) => { setInputKey(e.target.value); setError(''); }} placeholder="Paste AIza... key here" className="w-full bg-[#0f1219] border border-white/10 rounded-xl px-4 py-3 text-white font-mono text-sm" />
             {error && <p className="text-red-400 text-xs">{error}</p>}
          </div>
          <button onClick={handleVerify} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Verify & Enter <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
export default HumanCheck;