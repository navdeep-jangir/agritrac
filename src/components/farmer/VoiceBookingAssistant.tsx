import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { parseVoiceTractorQuery, ParsedVoiceQuery } from '@/lib/voiceParser';
import { AgritracStore } from '@/lib/store';
import { DEFAULT_TRACTOR_IMAGE } from '@/lib/mockData';
import { formatCurrency } from '@/lib/utils';
import {
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  Volume2,
  Globe,
  ArrowRight,
  Tractor,
  MapPin,
  Star,
  Send
} from 'lucide-react';

interface VoiceLanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}

const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी (Hindi)' },
  { code: 'en-IN', label: 'English', nativeLabel: 'English (India)' },
  { code: 'pa-IN', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी (Marathi)' },
  { code: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી (Gujarati)' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ் (Tamil)' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు (Telugu)' },
];

interface VoiceBookingAssistantProps {
  onApplyVoiceQuery?: (
    query: string,
    parsed?: { implement?: string; duration?: number; hp?: string }
  ) => void;
}

export const VoiceBookingAssistant: React.FC<VoiceBookingAssistantProps> = ({
  onApplyVoiceQuery,
}) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const isHi = language === 'hi';

  const [selectedVoiceLang, setSelectedVoiceLang] = useState<string>('hi-IN');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [parsedResult, setParsedResult] = useState<ParsedVoiceQuery | null>(null);

  const recognitionRef = useRef<any>(null);
  const latestTranscriptRef = useRef<string>('');

  const SAMPLE_PROMPTS = [
    '2 ghante ke liye tractor chahiye',
    '4 ghante rotavator ke saath',
    'Kal subah trolley chahiye',
    'Mereko 2 ghante ke liye tractor chahiye rovtor ke sath',
    'Aaj shaam 3 ghante cultivator Mahindra',
  ];

  // Speak back short confirmation using SpeechSynthesis
  const speakConfirmation = (parsed: ParsedVoiceQuery) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const parts: string[] = [];
      if (parsed.durationHours) {
        parts.push(
          selectedVoiceLang === 'en-IN'
            ? `for ${parsed.durationHours} hours`
            : `${parsed.durationHours} ghante ke liye`
        );
      }
      if (parsed.implement) {
        parts.push(
          selectedVoiceLang === 'en-IN'
            ? `with ${parsed.implement}`
            : `${parsed.implement} ke saath`
        );
      }
      const message =
        selectedVoiceLang === 'en-IN'
          ? `Showing available tractors ${parts.join(' ')}.`
          : `${parts.join(' ')} available tractors dikha raha hoon.`;

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = selectedVoiceLang;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis errors in restricted environments
    }
  };

  const processQuery = (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;

    const parsed = parseVoiceTractorQuery(clean);
    setTranscript(clean);
    setParsedResult(parsed);
    setFeedbackMsg(
      isHi
        ? `AI ने समझा: "${clean}"`
        : `AI understood: "${clean}"`
    );

    speakConfirmation(parsed);

    if (onApplyVoiceQuery) {
      onApplyVoiceQuery(clean, {
        implement: parsed.implement,
        duration: parsed.durationHours,
        hp: parsed.hpTier,
      });
    }
  };

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = selectedVoiceLang;

      recognition.onstart = () => {
        setIsListening(true);
        latestTranscriptRef.current = '';
        setFeedbackMsg(
          isHi
            ? `सुन रहे हैं (${selectedVoiceLang})... कृपया बोलें`
            : `Listening (${selectedVoiceLang})... Please speak now`
        );
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        latestTranscriptRef.current = currentTranscript;
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        setFeedbackMsg(
          isHi
            ? 'आवाज पहचानने में समस्या हुई। कृपया नीचे दिए गए उदाहरणों में से चुनें या टाइप करें।'
            : 'Voice recognition error. Please tap a sample prompt or type below.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
        if (latestTranscriptRef.current.trim()) {
          processQuery(latestTranscriptRef.current);
        }
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVoiceLang, isHi]);

  const toggleListening = () => {
    if (!speechSupported) {
      setFeedbackMsg(
        isHi
          ? 'ब्राउज़र में सीधे माइक्रोफ़ोन उपलब्ध नहीं है। नीचे दिए गए किसी भी विकल्प पर क्लिक करें।'
          : 'Microphone not supported in this browser. Tap a sample query or type below.'
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setParsedResult(null);
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Filter matching active tractors based on parsed voice intent
  const matchingTractors = useMemo(() => {
    if (!parsedResult) return [];
    const activeTractors = AgritracStore.getTractors().filter((t) => t.status === 'active');

    return activeTractors
      .filter((t) => {
        if (parsedResult.implement) {
          const impLower = parsedResult.implement.toLowerCase();
          const hasImp = t.implements.some(
            (imp) => imp.toLowerCase().includes(impLower) || impLower.includes(imp.toLowerCase())
          );
          if (!hasImp) return false;
        }
        if (parsedResult.brand) {
          if (!t.brand.toLowerCase().includes(parsedResult.brand.toLowerCase())) {
            return false;
          }
        }
        if (parsedResult.hp) {
          if (t.horsepower < parsedResult.hp - 5) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => (a.distance_km || 5) - (b.distance_km || 5));
  }, [parsedResult]);

  // Build pre-filled query string for /tractors or /book/:id
  const buildSearchQueryParams = (parsed: ParsedVoiceQuery) => {
    const qp = new URLSearchParams();
    if (parsed.durationHours) qp.set('hours', String(parsed.durationHours));
    if (parsed.implement) qp.set('implement', parsed.implement);
    if (parsed.date) qp.set('date', parsed.date);
    if (parsed.time) qp.set('time', parsed.time);
    if (parsed.hp) qp.set('hp', String(parsed.hp));
    if (parsed.brand) qp.set('brand', parsed.brand);
    return qp.toString();
  };

  const handleOpenInSearch = () => {
    if (!parsedResult) return;
    const qs = buildSearchQueryParams(parsedResult);
    navigate(`/tractors?${qs}`);
  };

  return (
    <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-[#143D24] text-white rounded-3xl p-6 sm:p-7 shadow-xl relative overflow-hidden space-y-5">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header + Language Selector */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F4C542] text-slate-950 text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-slate-950" />
              <span>{isHi ? 'AI वॉइस बुकिंग सहायक' : 'AI Voice Booking Assistant'}</span>
            </span>
            <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isHi ? '7 भारतीय भाषाएँ समर्थित' : '7 Indian Languages Supported'}</span>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
            {isHi
              ? 'अपनी भाषा में बोलें, तुरंत सही ट्रैक्टर बुक करें'
              : 'Speak naturally in your language to find & book tractors'}
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            {isHi
              ? 'उदाहरण: "मेरेको 2 घंटे के लिए ट्रैक्टर चाहिए रोटावेटर के साथ" या "कल सुबह ट्रॉली चाहिए"'
              : 'Try saying: "2 ghante ke liye tractor chahiye rotavator ke saath" or "Kal subah trolley chahiye"'}
          </p>
        </div>

        {/* Language Selector & Microphone */}
        <div className="flex items-center gap-4 shrink-0 self-start md:self-center">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-2.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1 mb-1">
              <Globe className="w-3 h-3" />
              <span>{isHi ? 'भाषा चुनें' : 'Voice Language'}</span>
            </label>
            <select
              value={selectedVoiceLang}
              onChange={(e) => setSelectedVoiceLang(e.target.value)}
              aria-label="Voice Assistant Language"
              className="bg-emerald-950 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl border border-emerald-700 focus:outline-none focus:ring-2 focus:ring-[#F4C542]"
            >
              {VOICE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={toggleListening}
              aria-label={isListening ? 'Stop voice recognition' : 'Start voice recognition'}
              className={`w-16 h-16 rounded-3xl flex items-center justify-center transition-all shadow-xl cursor-pointer ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse ring-4 ring-red-400/50'
                  : 'bg-[#F4C542] hover:bg-amber-400 text-slate-950 hover:scale-105'
              }`}
            >
              {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </button>
            <span className="text-[11px] font-bold text-emerald-200 mt-1.5">
              {isListening
                ? isHi
                  ? 'सुन रहे हैं...'
                  : 'Listening...'
                : isHi
                ? 'माइक दबाएं'
                : 'Tap to Speak'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Type / Test Input for Instant Testing */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manualInput.trim()) {
            processQuery(manualInput);
            setManualInput('');
          }
        }}
        className="relative z-10 flex items-center gap-2"
      >
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder={
            isHi
              ? 'या बोलने के बजाय यहां लिखें: e.g. "2 ghante ke liye rotavator ke saath tractor"'
              : 'Or type a voice phrase to test: e.g. "mereko 2 ghante ke liye tractor chahiye rovtor ke sath"'
          }
          className="flex-1 px-4 py-2.5 rounded-2xl bg-black/30 border border-white/15 text-xs sm:text-sm text-white placeholder-emerald-200/50 focus:outline-none focus:ring-2 focus:ring-[#F4C542]"
        />
        <button
          type="submit"
          className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl flex items-center gap-1.5 cursor-pointer shrink-0 transition"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{isHi ? 'खोजें' : 'Parse & Find'}</span>
        </button>
      </form>

      {/* Sample Voice Prompt Chips */}
      <div className="relative z-10 pt-1">
        <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-2">
          {isHi ? 'बोलकर या क्लिक करके तुरंत जांचें:' : 'Tap a Sample Voice Prompt:'}
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => processQuery(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>🗣️</span>
              <span>"{prompt}"</span>
            </button>
          ))}
        </div>
      </div>

      {/* AI Understood Intent Chips + Matching Tractors */}
      {(transcript || feedbackMsg) && (
        <div className="relative z-10 p-4 sm:p-5 bg-black/35 backdrop-blur-md rounded-2xl border border-white/15 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-white font-semibold italic">
                {feedbackMsg || `"${transcript}"`}
              </span>
            </div>

            {parsedResult && (
              <button
                type="button"
                onClick={handleOpenInSearch}
                className="px-3.5 py-1.5 bg-[#F4C542] hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow"
              >
                <span>{isHi ? 'फ़िल्टर किए गए सभी ट्रैक्टर देखें' : 'Open in /tractors Search'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Extracted Parameter Chips */}
          {parsedResult && (
            <div className="flex flex-wrap gap-2">
              {parsedResult.durationHours && (
                <span className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                  ⏱️ {parsedResult.durationHours} {isHi ? 'घंटे' : 'Hours'}
                </span>
              )}
              {parsedResult.implement && (
                <span className="px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-200 text-xs font-black">
                  🚜 {parsedResult.implement}
                </span>
              )}
              {parsedResult.dateLabel && (
                <span className="px-3 py-1 rounded-xl bg-blue-400/20 border border-blue-400/40 text-blue-200 text-xs font-black">
                  📅 {parsedResult.dateLabel === 'tomorrow' ? (isHi ? 'कल (Tomorrow)' : 'Tomorrow') : (isHi ? 'आज (Today)' : 'Today')}
                </span>
              )}
              {parsedResult.time && (
                <span className="px-3 py-1 rounded-xl bg-purple-400/20 border border-purple-400/40 text-purple-200 text-xs font-black">
                  🕐 {parsedResult.time}
                </span>
              )}
              {parsedResult.brand && (
                <span className="px-3 py-1 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-black">
                  🏷️ {parsedResult.brand}
                </span>
              )}
              {parsedResult.hp && (
                <span className="px-3 py-1 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-black">
                  ⚡ {parsedResult.hp}+ HP
                </span>
              )}
            </div>
          )}

          {/* Matching Available Tractors Preview */}
          {parsedResult && (
            <div className="pt-2 border-t border-white/10 space-y-2.5">
              <p className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                <Tractor className="w-4 h-4" />
                <span>
                  {isHi
                    ? `मिलते-जुलते ${matchingTractors.length} उपलब्ध ट्रैक्टर:`
                    : `${matchingTractors.length} Matching Available Tractors:`}
                </span>
              </p>

              {matchingTractors.length === 0 ? (
                <p className="text-xs text-emerald-100/70">
                  {isHi
                    ? 'इस विशिष्ट फ़िल्टर के लिए कोई ट्रैक्टर नहीं मिला। सभी ट्रैक्टर देखने के लिए ऊपर क्लिक करें।'
                    : 'No exact match found. Click "Open in /tractors Search" to view all available tractors.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingTractors.slice(0, 4).map((tractor) => {
                    const bookingQs = buildSearchQueryParams(parsedResult);
                    return (
                      <div
                        key={tractor.id}
                        className="p-3 rounded-2xl bg-white text-slate-900 flex items-center justify-between gap-3 shadow"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={tractor.images[0] || DEFAULT_TRACTOR_IMAGE}
                            alt={tractor.model}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = DEFAULT_TRACTOR_IMAGE;
                            }}
                          />
                          <div className="min-w-0">
                            <h4 className="font-black text-xs sm:text-sm text-slate-900 truncate">
                              {tractor.brand} {tractor.model}
                            </h4>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                              <span className="font-bold text-emerald-800">{formatCurrency(tractor.hourly_rate)}/hr</span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 truncate">
                                <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                                {tractor.location_village}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-amber-600 font-bold">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{tractor.rating.toFixed(1)}</span>
                              <span className="text-slate-400">• {tractor.horsepower} HP</span>
                            </div>
                          </div>
                        </div>

                        <Link
                          to={`/book/${tractor.id}${bookingQs ? `?${bookingQs}` : ''}`}
                          className="px-3 py-2 bg-[#143D24] hover:bg-[#0c2817] text-white font-black text-xs rounded-xl shrink-0 shadow transition"
                        >
                          {isHi ? 'बुक करें' : 'Book'}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
