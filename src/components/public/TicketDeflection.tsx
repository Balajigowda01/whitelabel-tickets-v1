'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Lightbulb, X, Loader2 } from 'lucide-react';
import { searchDeflectionFAQs } from '@/lib/actions/faq';

interface TicketDeflectionProps {
  subject: string;
}

export default function TicketDeflection({ subject }: TicketDeflectionProps) {
  const [suggestion, setSuggestion] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!subject || subject.length < 5) {
      setSuggestion(null);
      setIsVisible(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await searchDeflectionFAQs(subject);
        if (res.suggestion) {
          setSuggestion(res.suggestion);
          setIsVisible(true);
        } else {
          setSuggestion(null);
          setIsVisible(false);
        }
      } catch (error) {
        console.error("Deflection lookup failed:", error);
      } finally {
        setIsLoading(false);
      }
    }, 800); // 800ms debounce

    return () => clearTimeout(timer);
  }, [subject]);

  if (!isVisible && !isLoading) return null;

  return (
    <div className={`transition-all duration-500 ease-in-out transform ${isVisible || isLoading ? 'max-h-[600px] mb-8 opacity-100 translate-y-0' : 'max-h-0 opacity-0 -translate-y-4'}`}>
      <div className="bg-zinc-900/90 border-2 border-dashed border-primary/40 rounded-3xl p-6 relative group shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <div className="absolute -top-3 -left-3 bg-primary p-2 rounded-xl shadow-lg shadow-primary/30">
          <Sparkles className="text-white" size={20} />
        </div>

        {isLoading ? (
          <div className="flex items-center gap-4 py-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <div>
              <p className="text-sm font-bold text-white mb-1 tracking-tight">AI Deflection Assistant</p>
              <p className="text-xs text-zinc-500 animate-pulse font-medium">Scanning knowledge base for instant solutions...</p>
            </div>
          </div>
        ) : suggestion && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Instant Solution Found</p>
                <h3 className="text-xl font-bold text-white tracking-tight leading-tight">{suggestion.question}</h3>
              </div>
              <button 
                onClick={() => setIsVisible(false)}
                className="text-zinc-600 hover:text-white transition-colors p-1"
                title="Dismiss"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-zinc-950/50 border border-zinc-800 rounded-2xl p-5 space-y-3 relative overflow-hidden group/card">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
              <p className="text-sm text-zinc-400 leading-relaxed italic border-l-2 border-primary/40 pl-4 py-1">
                "{suggestion.recommendation}"
              </p>
              <div className="text-sm text-zinc-300 leading-relaxed font-medium">
                {suggestion.answer}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest whitespace-nowrap">
                <Lightbulb size={14} className="animate-pulse" />
                Deflection Mode Active
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsVisible(false)}
                  className="text-xs font-black text-zinc-500 hover:text-primary transition-all hover:underline"
                >
                  I'll check this first
                </button>
                <span className="hidden sm:inline text-zinc-800">|</span>
                <span className="text-[10px] text-zinc-600 font-medium italic text-right">Still need a ticket? Proceed below.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
