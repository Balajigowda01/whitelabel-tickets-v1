'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { resolveWithClosure } from '@/lib/actions/tickets';
import { verifyResolution } from '@/lib/actions/ai';
import { toast } from 'sonner';

interface ResolveTicketButtonProps {
  ticketId: string;
  disabled?: boolean;
}

export default function ResolveTicketButton({ ticketId, disabled }: ResolveTicketButtonProps) {
  const [state, setState] = useState<'IDLE' | 'ANALYZING' | 'CAUTION' | 'SUCCESS'>('IDLE');
  const [data, setData] = useState<{ closureNote: string; warning?: string } | null>(null);

  async function handleStartResolve() {
    setState('ANALYZING');
    try {
      const result = await verifyResolution(ticketId);
      setData(result);
      if (result.solved) {
        // Automatically proceed if AI confirms resolution
        await finalize(result.closureNote);
      } else {
        setState('CAUTION');
        toast.warning("Safety Check: AI detected potential unresolved issues.");
      }
    } catch (error) {
      toast.error("AI Audit failed. Reverting to manual.");
      setState('IDLE');
    }
  }

  async function finalize(note: string) {
    setState('ANALYZING');
    try {
      const res = await resolveWithClosure(ticketId, note);
      if (res.success) {
        setState('SUCCESS');
        toast.success("Ticket closed with AI-generated summary.");
      } else {
        toast.error("Failed to update ticket status.");
        setState('IDLE');
      }
    } catch (e) {
       toast.error("Operational error during resolution.");
       setState('IDLE');
    }
  }

  if (state === 'SUCCESS' || disabled) {
     return (
       <div className="w-full py-4 flex items-center justify-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-inner">
         <CheckCircle2 size={18} /> Cycle Completed
       </div>
     );
  }

  if (state === 'CAUTION') {
    return (
      <div className="space-y-4 bg-zinc-950 border border-amber-500/30 p-6 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-500 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <AlertTriangle size={60} className="text-amber-500" />
        </div>
        
        <div className="flex items-center gap-2 text-amber-500 font-black text-[10px] uppercase tracking-[0.25em]">
          <AlertTriangle size={14} /> AI Caution Warning
        </div>
        
        <div className="relative z-10 space-y-3">
          <p className="text-[11px] text-zinc-400 leading-relaxed font-bold italic border-l-2 border-amber-500/40 pl-4 py-1">
            "{data?.warning || "Resolution cannot be definitively confirmed from the communication history."}"
          </p>
          
          <div className="flex flex-col gap-2 pt-2">
            <button 
              onClick={() => finalize(data?.closureNote || "Resolving the case as discussed.")}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-amber-500/20"
            >
              Verify & Resolve Anyway
            </button>
            <button 
              onClick={() => setState('IDLE')}
              className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Back to Thread
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button 
      onClick={handleStartResolve}
      disabled={state === 'ANALYZING'}
      className="w-full py-4 flex items-center justify-center gap-3 bg-primary hover:brightness-110 disabled:opacity-80 disabled:hover:brightness-100 disabled:cursor-wait text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.15em] transition-all active:scale-95 shadow-[0_25px_60px_rgba(0,0,0,0.4)] shadow-primary/30 group relative overflow-hidden"
    >
      {state === 'ANALYZING' ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Performing Safety Audit...
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          <ShieldCheck size={20} className="relative z-10 group-hover:scale-110 transition-transform" />
          <span className="relative z-10">Smart Resolve Loop</span>
          <ArrowRight size={16} className="relative z-10 opacity-40 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
        </>
      )}
    </button>
  );
}
