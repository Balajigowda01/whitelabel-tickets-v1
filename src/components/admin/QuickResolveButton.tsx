'use client';

import { useState } from 'react';
import { Power, Loader2, CheckCircle2 } from 'lucide-react';
import { resolveWithClosure } from '@/lib/actions/tickets';
import { verifyResolution } from '@/lib/actions/ai';
import { toast } from 'sonner';

export default function QuickResolveButton({ ticketId, disabled }: { ticketId: string; disabled?: boolean }) {
  const [isResolving, setIsResolving] = useState(false);
  const [completed, setCompleted] = useState(disabled);

  async function handleQuickResolve() {
    setIsResolving(true);
    try {
      // 1. Get the closure note from AI (FAST)
      const audit = await verifyResolution(ticketId);
      
      // 2. Resolve immediately with the note (Bypass Safety Caution)
      const res = await resolveWithClosure(ticketId, audit.closureNote || "Resolving the case as discussed.");
      
      if (res.success) {
        setCompleted(true);
        toast.success("Manual Resolution: Closure note posted and ticket resolved.");
      } else {
        toast.error("Manual resolution failed.");
      }
    } catch (err) {
      toast.error("System error during quick resolution.");
    } finally {
      setIsResolving(false);
    }
  }

  if (completed) {
    return (
      <div className="w-full py-3 bg-zinc-800/10 border border-zinc-800/50 text-zinc-500 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 opacity-50">
        <CheckCircle2 size={14} /> Resolved
      </div>
    );
  }

  return (
    <button
      onClick={handleQuickResolve}
      disabled={isResolving}
      className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 group"
    >
      {isResolving ? (
        <>
          <Loader2 size={14} className="animate-spin text-primary" />
          Processing...
        </>
      ) : (
        <>
          <Power size={14} className="group-hover:text-primary transition-colors" />
          Quick Resolve
        </>
      )}
    </button>
  );
}
