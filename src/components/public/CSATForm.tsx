'use client';

import { useState } from 'react';
import { submitTicketFeedback } from '@/lib/actions/tickets';
import { Star, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface CSATFormProps {
  ticketId: string;
}

export default function CSATForm({ ticketId }: CSATFormProps) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a star rating.');
      return;
    }

    setIsPending(true);
    const formData = new FormData();
    formData.append('ticketId', ticketId);
    formData.append('rating', rating.toString());
    formData.append('feedback', feedback);

    try {
      const result = await submitTicketFeedback(formData);
      if (result.success) {
        setIsSubmitted(true);
        toast.success('Thank you for your feedback!');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('An unexpected error occurred.');
    } finally {
      setIsPending(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-10 text-center space-y-4 animate-in fade-in zoom-in duration-500">
        <div className="inline-flex p-4 bg-emerald-500/20 rounded-full">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="text-xl font-bold text-white">Experience Recorded</h3>
        <p className="text-zinc-400 text-sm max-w-xs mx-auto">Your feedback helps us maintain our elite support standards. We appreciate your input.</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
      <div className="bg-gradient-to-r from-primary/20 to-transparent p-6 border-b border-zinc-800">
        <h3 className="text-lg font-bold text-white">How was your experience?</h3>
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest mt-1">CSAT Feedback Protocol</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        <div className="flex flex-col items-center gap-4">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Select Rating</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="transition-all duration-200 focus:outline-none"
              >
                <Star
                  size={36}
                  className={`${
                    (hover || rating) >= star 
                      ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]' 
                      : 'text-zinc-700'
                  } transition-all`}
                />
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-amber-500/80 uppercase tracking-widest h-4">
            {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Great' : rating === 5 ? 'Elite' : ''}
          </p>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] pl-1">Optional Comments</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Share any additional thoughts on our resolution quality..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-white text-sm font-medium resize-none min-h-[100px] focus:border-primary outline-none transition-colors placeholder:text-zinc-800"
          />
        </div>

        <button
          type="submit"
          disabled={isPending || rating === 0}
          className="w-full py-4 bg-white text-zinc-950 font-black tracking-[0.2em] text-[10px] uppercase rounded-xl hover:bg-zinc-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2"
        >
          {isPending ? <Loader2 className="animate-spin" size={18} /> : <Send size={16} />}
          {isPending ? 'Logging Data...' : 'Finalize Feedback'}
        </button>
      </form>
    </div>
  );
}
