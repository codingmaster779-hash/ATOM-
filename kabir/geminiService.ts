import { GoogleGenAI, Modality, GenerateContentResponse, Part, Content } from "@google/genai";
import { Attachment, WebSource, MapSource, Message } from "./types";
import { GEMINI_MODEL_TEXT, GEMINI_MODEL_TTS, SAFETY_SETTINGS } from "./constants";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("System Error: Neural Link Offline. Please configure API_KEY in Vercel settings.");
  }
  return new GoogleGenAI({ apiKey });
};

interface GenResponse {
  text: string;
  webSources: WebSource[];
  mapSources: MapSource[];
}

export const generateResponse = async (
  prompt: string,
  attachments: Attachment[],
  history: Message[],
  systemInstruction: string,
  userLocation?: { latitude: number; longitude: number }
): Promise<GenResponse> => {
  const ai = getClient();

  const contents: Content[] = history
    .filter(msg => !msg.isError)
    .map(msg => {
      const parts: Part[] = [];
      if (msg.attachments) {
        msg.attachments.forEach(att => {
          if (att.data && att.mimeType) {
            parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
          }
        });
      }
      if (msg.text) parts.push({ text: msg.text });
      return { role: msg.role, parts: parts };
    })
    .filter(content => content.parts.length > 0);

  const currentParts: Part[] = [];
  attachments.forEach(att => {
    if (att.data && att.mimeType) {
      currentParts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
    }
  });
  if (prompt) currentParts.push({ text: prompt });
  if (currentParts.length > 0) contents.push({ role: 'user', parts: currentParts });

  const config: any = {
    systemInstruction,
    safetySettings: SAFETY_SETTINGS,
    tools: [{ googleSearch: {} }] // Mandatory Search Grounding
  };

  if (userLocation) {
    config.tools.push({ googleMaps: {} });
    config.toolConfig = {
      retrievalConfig: {
        latLng: { latitude: userLocation.latitude, longitude: userLocation.longitude }
      }
    };
  }

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: GEMINI_MODEL_TEXT,
    contents,
    config
  });

  const text = response.text || "Neural connection timeout.";
  const webSources: WebSource[] = [];
  const mapSources: MapSource[] = [];
  
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  chunks.forEach((chunk: any) => {
    if (chunk.web) webSources.push({ uri: chunk.web.uri, title: chunk.web.title });
    if (chunk.maps) mapSources.push({ uri: chunk.maps.uri, title: chunk.maps.title || "View Location" });
  });

  return { text, webSources, mapSources };
};

export const speakText = async (text: string, voiceName: string = 'Kore') => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_TTS,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContextClass({ sampleRate: 24000 });
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);

    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start();
  } catch (error) {
    console.error("TTS Failed:", error);
  }
};