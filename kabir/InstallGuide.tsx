import React from 'react';
import { X, Smartphone, Download, Share, Laptop, Cloud } from 'lucide-react';

interface Props { isOpen: boolean; onClose: () => void; }

const InstallGuide: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#0a0a0a] p-6 rounded-2xl max-w-md w-full border border-white/10 shadow-2xl">
        <div className="flex justify-between mb-4 text-white font-bold text-lg"><span>Save Atom AI</span><button onClick={onClose}><X /></button></div>
        <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg mb-4">
          <h3 className="text-blue-400 font-bold text-sm flex gap-2 items-center"><Cloud className="w-4 h-4"/> Cloud Access</h3>
          <p className="text-xs text-gray-400 mt-1">This link is persistent. Add it to your home screen for quick access.</p>
        </div>
        <div className="space-y-4">
          <div className="p-3 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-cyan-400 font-bold flex gap-2 text-sm"><Smartphone className="w-4 h-4" /> Android / iOS</h3>
            <p className="text-[10px] text-gray-500 mt-1 uppercase">Add to Home Screen</p>
          </div>
          <div className="p-3 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-emerald-400 font-bold flex gap-2 text-sm"><Laptop className="w-4 h-4" /> Desktop</h3>
            <p className="text-[10px] text-gray-500 mt-1 uppercase">Install App via Browser Bar</p>
          </div>
        </div>
        <button onClick={onClose} className="w-full mt-6 py-3 bg-blue-600 rounded-xl text-white font-bold">Close</button>
      </div>
    </div>
  );
};
export default InstallGuide;