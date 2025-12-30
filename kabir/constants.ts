import { AppMode, SafetySetting } from './types';
import { 
  BookOpen, 
  Code2, 
  Feather, 
  MessageSquare 
} from 'lucide-react';

export const GEMINI_MODEL_TEXT = 'gemini-3-flash-preview';
export const GEMINI_MODEL_TTS = 'gemini-2.5-flash-preview-tts';

export const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: SafetySetting.BLOCK_ONLY_HIGH },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: SafetySetting.BLOCK_ONLY_HIGH },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: SafetySetting.BLOCK_ONLY_HIGH },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: SafetySetting.BLOCK_ONLY_HIGH }
];

export const DEFAULT_SYSTEM_INSTRUCTION = `You are Atom AI, an advanced neural assistant designed for multimodal intelligence.
Your responses are concise, technically accurate, and formatted using professional Markdown.
You have integrated access to real-time information via Google Search grounding.
Always provide factual, up-to-date data. If you use search grounding, citations are automatically handled.`;

export const MODE_CONFIG = {
  [AppMode.GENERAL]: {
    icon: MessageSquare,
    color: 'text-blue-400',
    prompt: "Provide helpful, general-purpose assistance with a focus on real-time accuracy."
  },
  [AppMode.STUDY]: {
    icon: BookOpen,
    color: 'text-emerald-400',
    prompt: "Act as an expert academic tutor. Use first-principles thinking to explain complex topics."
  },
  [AppMode.CODING]: {
    icon: Code2,
    color: 'text-purple-400',
    prompt: "Act as a senior software architect. Provide clean, documented code and perform technical analysis."
  },
  [AppMode.CREATIVE]: {
    icon: Feather,
    color: 'text-pink-400',
    prompt: "Act as a creative strategist. Focus on evocative language and innovative ideation."
  }
};