'use client';

import { useState } from 'react';
import { takeOverTicket } from '@/lib/actions/tickets';
import { UserRoundCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface TakeOverButtonProps {
  ticketId: string;
}

export default function TakeOverButton({ ticketId }: TakeOverButtonProps) {
  const [isPending, setIsPending] = useState(false);

  const handleTakeOver = async () => {
    if (!confirm('Are you sure you want to take over this ticket? This will reassign it to you instantly.')) return;
    
    setIsPending(true);
    try {
      const result = await takeOverTicket(ticketId);
      if (result.success) {
        toast.success('Ticket taken over successfully');
      } else {
        toast.error(result.error || 'Failed to take over ticket');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleTakeOver}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-950 border border-zinc-800 hover:border-primary/50 text-zinc-300 hover:text-white rounded-2xl text-xs font-bold uppercase tracking-widest transition-all group disabled:opacity-50"
    >
      {isPending ? (
        <Loader2 size={16} className="animate-spin text-primary" />
      ) : (
        <UserRoundCheck size={16} className="text-primary group-hover:scale-110 transition-transform" />
      )}
      {isPending ? 'Processing...' : 'Take Over Ticket'}
    </button>
  );
}
