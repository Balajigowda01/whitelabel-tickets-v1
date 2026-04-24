'use client';

import { useState } from 'react';
import { RefreshCcw, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

// I need an action for this, I'll create it in tickets.ts
import { reopenTicket } from '@/lib/actions/tickets';

export default function ReopenTicketButton({ ticketId }: { ticketId: string }) {
  const [isReopening, setIsReopening] = useState(false);
  const router = useRouter();

  async function handleReopen() {
    setIsReopening(true);
    try {
      const res = await reopenTicket(ticketId);
      if (res.success) {
        toast.success("Ticket successfully reopened for administrative action.");
        router.refresh();
      } else {
        toast.error("Failed to reopen ticket.");
      }
    } catch (err) {
      toast.error("A system error occurred.");
    } finally {
      setIsReopening(false);
    }
  }

  return (
    <button
      onClick={handleReopen}
      disabled={isReopening}
      className="w-full py-4 flex items-center justify-center gap-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-50"
    >
      {isReopening ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <>
          <RefreshCcw size={18} />
          Reopen Protocol
        </>
      )}
    </button>
  );
}
