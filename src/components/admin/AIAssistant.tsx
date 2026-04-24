'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Copy, Loader2, RefreshCcw, Heart, Info, CheckCircle } from 'lucide-react';
import { generateAIResponseSuggestions } from '@/lib/actions/ai';
import { toast } from 'sonner';

interface AIAssistantProps {
  ticketId: string;
}

interface Suggestions {
  empathic: string;
  technical: string;
  closure: string;
  isMock: boolean;
  error?: string;
}

export default function AIAssistant({ ticketId }: AIAssistantProps) {
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function getSuggestions() {
    setIsLoading(true);
    try {
      const data = await generateAIResponseSuggestions(ticketId);
      setSuggestions(data);
      if (data.error) {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error('Failed to generate AI suggestions');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getSuggestions();

    // Real-Time Interaction Sync
    import('@/lib/pusher-client').then(({ pusherClient }) => {
      const channel = pusherClient.subscribe(`ticket-${ticketId}`);
      channel.bind('new-comment', (data: any) => {
        // Automatically refresh suggestions if a public comment arrives
        if (!data.isInternal) {
          getSuggestions();
        }
      });
      
      return () => {
        pusherClient.unsubscribe(`ticket-${ticketId}`);
      };
    });
  }, [ticketId]);

  function copyToReply(content: string) {
    const event = new CustomEvent('copy-ai-suggestion', {
      detail: { content }
    });
    window.dispatchEvent(event);
  }

  return (
    <div className="bg-zinc-900 border-2 border-dashed border-primary/30 rounded-2xl p-6 space-y-6 shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest">
          <Sparkles size={16} className="animate-pulse" />
          AI Response Assistant
        </div>
        <button 
          onClick={getSuggestions} 
          disabled={isLoading}
          className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors disabled:opacity-50"
        >
          <RefreshCcw size={14} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-10 space-y-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-[10px] text-zinc-500 font-medium animate-pulse">Analyzing ticket context...</p>
        </div>
      ) : suggestions ? (
        <div className="space-y-4">
          {suggestions.isMock && (
            <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg text-[9px] text-amber-500 font-bold uppercase tracking-tighter text-center">
              Fallback Mode: API Key Missing
            </div>
          )}
          
          <SuggestionCard 
            title="Empathic" 
            content={suggestions.empathic} 
            icon={<Heart size={14} className="text-pink-400" />}
            onCopy={() => copyToReply(suggestions.empathic)}
          />
          
          <SuggestionCard 
            title="Technical" 
            content={suggestions.technical} 
            icon={<Info size={14} className="text-sky-400" />}
            onCopy={() => copyToReply(suggestions.technical)}
          />

          <SuggestionCard 
            title="Closure" 
            content={suggestions.closure} 
            icon={<CheckCircle size={14} className="text-emerald-400" />}
            onCopy={() => copyToReply(suggestions.closure)}
          />
        </div>
      ) : (
        <div className="text-center py-10">
          <button 
            onClick={getSuggestions}
            className="text-xs font-bold text-primary hover:underline"
          >
            Generate Suggestions
          </button>
        </div>
      )}

      <div className="pt-4 border-t border-zinc-800">
        <p className="text-[10px] text-zinc-500 leading-relaxed italic">
          AI can make mistakes. Please review all suggestions before sending them to the client.
        </p>
      </div>
    </div>
  );
}

function SuggestionCard({ title, content, icon, onCopy }: { title: string; content: string; icon: React.ReactNode; onCopy: () => void }) {
  return (
    <div className="group bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-3 hover:border-primary/50 transition-all shadow-sm hover:shadow-primary/5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{title}</span>
        </div>
        <button 
          onClick={onCopy}
          className="text-zinc-600 hover:text-primary transition-colors p-1"
          title="Copy to Reply"
        >
          <Copy size={14} />
        </button>
      </div>
      <p className="text-xs text-zinc-300 leading-relaxed font-medium line-clamp-3 group-hover:line-clamp-none transition-all transition-duration-300 cursor-default">
        "{content}"
      </p>
    </div>
  );
}
