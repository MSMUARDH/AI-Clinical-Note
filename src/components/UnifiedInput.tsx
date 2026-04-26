import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';

interface UnifiedInputProps {
  onProcess: (text: string) => Promise<void>;
  isProcessing: boolean;
  user: User | null;
}

export default function UnifiedInput({ onProcess, isProcessing, user }: UnifiedInputProps) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionClass = (window as unknown as { SpeechRecognition: unknown; webkitSpeechRecognition: unknown }).SpeechRecognition || (window as unknown as { SpeechRecognition: unknown; webkitSpeechRecognition: unknown }).webkitSpeechRecognition;
    if (SpeechRecognitionClass) {
      recognitionRef.current = new (SpeechRecognitionClass as any)(); // eslint-disable-line @typescript-eslint/no-explicit-any
      if (recognitionRef.current) {
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          
          if (finalTranscript) {
             setText(prev => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + finalTranscript);
          }
        };

        recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error', event.error);
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
    setIsListening(!isListening);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isProcessing && user) {
      onProcess(text);
      setText('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-white">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-500" />
          Unified Clinical Input
        </h2>
        <div className="flex gap-2">
          {!user ? (
             <div className="text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-100 font-bold uppercase">
               Sign in required
             </div>
          ) : (
            <button
              type="button"
              onClick={toggleListening}
              className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all ${
                isListening 
                  ? 'bg-red-600 text-white animate-pulse' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-white' : 'bg-red-500'}`}></span>
              {isListening ? 'Listening' : 'Speak'}
            </button>
          )}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or use the 'Speak' button to enter clinical notes..."
        className="flex-1 p-6 text-sm text-slate-700 leading-relaxed outline-none resize-none font-sans scrollbar-thin overflow-y-auto"
        disabled={isProcessing || !user}
      />
      
      <div className="h-12 bg-slate-50 border-t border-slate-100 px-4 flex items-center justify-between">
        <p className="text-[10px] text-slate-400 italic">
          {isProcessing ? 'AI is processing notes...' : isListening ? 'AI is listening and parsing...' : 'Capture drug info, labs, and observations in context.'}
        </p>
        
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-slate-400 tracking-tighter uppercase">Secure • Clinical Environment</span>
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || isProcessing || !user}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 disabled:opacity-30 transition-all"
          >
            {isProcessing ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
            Process
          </button>
        </div>
      </div>
    </div>
  );
}
