import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Mic, MicOff, Sparkles, CheckCircle2, AlertCircle, Volume2 } from 'lucide-react';

interface VoiceBookingAssistantProps {
  onApplyVoiceQuery: (query: string, parsed?: { implement?: string; duration?: number; hp?: string }) => void;
}

export const VoiceBookingAssistant: React.FC<VoiceBookingAssistantProps> = ({ onApplyVoiceQuery }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Quick preset voice queries for simulated fallback & one-click convenience
  const PRESET_QUERIES = [
    {
      text: isHi ? 'कल सुबह 4 घंटे रोटावेटर चाहिए' : 'Need 4 hours rotavator tomorrow morning',
      implement: 'Rotavator',
      duration: 4
    },
    {
      text: isHi ? 'आज दोपहर 3 घंटे कल्टीवेटर' : 'Cultivator for 3 hours today',
      implement: 'Cultivator',
      duration: 3
    },
    {
      text: isHi ? '55 HP ट्रैक्टर ट्रॉली व जुताई हेतु' : '55 HP tractor for heavy ploughing',
      implement: 'Plough',
      hp: '55+'
    },
    {
      text: isHi ? 'सीड ड्रिल बुवाई के लिए 5 घंटे' : 'Seed drill for planting 5 hours',
      implement: 'Seed Drill',
      duration: 5
    }
  ];

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = isHi ? 'hi-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setFeedbackMsg(isHi ? 'कृपया बोलें, हम सुन रहे हैं...' : 'Listening, please speak your booking request...');
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        setFeedbackMsg(isHi ? 'आवाज पहचानने में समस्या हुई। कृपया नीचे दिए गए उदाहरणों में से चुनें।' : 'Voice recognition error. You can click an example query below.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [isHi]);

  const toggleListening = () => {
    if (!speechSupported) {
      setFeedbackMsg(isHi ? 'ब्राउज़र में सीधे माइक्रोफ़ोन उपलब्ध नहीं है। नीचे दिया गया कोई भी विकल्प चुनें।' : 'Microphone not supported in this browser. Please select an example chip below.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const parseAndApply = (queryText: string, preset?: { implement?: string; duration?: number; hp?: string }) => {
    let implement = preset?.implement;
    let duration = preset?.duration;
    let hp = preset?.hp;

    const lower = queryText.toLowerCase();

    if (!implement) {
      if (lower.includes('रोटावेटर') || lower.includes('rotavator')) implement = 'Rotavator';
      else if (lower.includes('कल्टीवेटर') || lower.includes('cultivator')) implement = 'Cultivator';
      else if (lower.includes('प्लाउ') || lower.includes('plough') || lower.includes('जुताई')) implement = 'Plough';
      else if (lower.includes('सीड ड्रिल') || lower.includes('seed drill') || lower.includes('बुवाई')) implement = 'Seed Drill';
    }

    if (!duration) {
      const match = queryText.match(/(\d+)\s*(घंटे|hours?|h)/i);
      if (match) {
        duration = parseInt(match[1], 10);
      }
    }

    if (!hp && (lower.includes('55') || lower.includes('heavy'))) {
      hp = '55+';
    }

    setFeedbackMsg(isHi ? `लागू किया गया: "${queryText}"` : `Applied: "${queryText}"`);
    onApplyVoiceQuery(queryText, { implement, duration, hp });
  };

  const handleApplyCurrent = () => {
    if (transcript.trim()) {
      parseAndApply(transcript);
    }
  };

  return (
    <div className="bg-gradient-to-r from-emerald-900 to-[#143D24] text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-slate-950" />
              <span>{isHi ? 'बोलकर बुक करें' : 'Voice Assistant'}</span>
            </span>
            <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isHi ? 'हिंदी एवं हिंग्लिश सहायता' : 'Hindi & Hinglish Supported'}</span>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white">
            {isHi ? 'अपनी जरूरत बोलें, हम सही ट्रैक्टर ढूंढ देंगे' : 'Speak your requirement to find available tractors instantly'}
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            {isHi
              ? 'जैसे: "कल सुबह 4 घंटे के लिए रोटावेटर" या नीचे दिए गए किसी भी विकल्प पर क्लिक करें'
              : 'Say for example: "Need a 50HP tractor with rotavator for 4 hours tomorrow"'}
          </p>
        </div>

        {/* Microphone action button */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <button
            type="button"
            onClick={toggleListening}
            className={`w-16 h-16 rounded-3xl flex items-center justify-center transition-all shadow-xl cursor-pointer ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse ring-4 ring-red-400/50'
                : 'bg-[#F4C542] hover:bg-amber-400 text-slate-950 hover:scale-105'
            }`}
            title={isListening ? 'Stop listening' : 'Start speaking'}
          >
            {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </button>
          <span className="text-[11px] font-bold text-emerald-200 mt-2">
            {isListening ? (isHi ? 'सुन रहे हैं...' : 'Listening...') : (isHi ? 'माइक दबाएं' : 'Tap to Speak')}
          </span>
        </div>
      </div>

      {/* Transcript & Feedback Area */}
      {(transcript || feedbackMsg) && (
        <div className="mt-4 p-3.5 bg-black/30 backdrop-blur-md rounded-2xl border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-white font-medium italic">
              "{transcript || feedbackMsg}"
            </span>
          </div>
          {transcript && !isListening && (
            <button
              type="button"
              onClick={handleApplyCurrent}
              className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-xs cursor-pointer shadow"
            >
              {isHi ? 'लागू करें' : 'Apply'}
            </button>
          )}
        </div>
      )}

      {/* Simulated / Quick Preset Query Chips */}
      <div className="mt-5 pt-4 border-t border-white/10">
        <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-2">
          {isHi ? 'त्वरित विकल्प (क्लिक करके खोजें):' : 'Suggested Voice Queries:'}
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_QUERIES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => parseAndApply(preset.text, preset)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>🗣️</span>
              <span>"{preset.text}"</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
