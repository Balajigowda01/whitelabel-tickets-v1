'use client';

import { useState, useEffect, Suspense } from 'react';
import TicketDeflection from '@/components/public/TicketDeflection';
import { Send, Terminal, Loader2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { createTicket } from '@/lib/actions/tickets';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

function NewTicketContent() {
  const router = useRouter();

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('title', subject);
      formData.append('description', description);
      // Client identity now comes from session — no name/email needed
      formData.append('useSession', 'true');
      
      const res = await createTicket(formData);
      if (res.success && res.ticket) {
        toast.success("Ticket logged! Redirecting to live timeline...");
        router.push('/dashboard/tickets/' + res.ticket.id);
      } else {
        toast.error(res.error || "Failed to submit ticket");
        setIsSubmitting(false);
      }
    } catch (err) {
      toast.error("A system error occurred.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-20 px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="space-y-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
            <ChevronLeft size={16} /> Back to Dashboard
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
            <Terminal size={12} />
            Support Nexus Self-Service
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter leading-[1.1]">Submit a Request</h1>
          <p className="text-zinc-500 text-lg font-medium max-w-xl italic">Describe your issue. Our AI will analyze it instantly and route it to the right team.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-1">Subject of Concern</label>
              <input 
                type="text" 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. I'm having trouble with billing"
                className="w-full bg-zinc-900 border-2 border-zinc-800 focus:border-primary/50 text-white rounded-3xl p-6 text-xl font-bold outline-none transition-all placeholder:text-zinc-800"
                required
              />
            </div>

            {/* AI Deflection Injection Point */}
            <TicketDeflection subject={subject} />

            <div className="space-y-3">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-1">Problem Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide details about your issue..."
                className="w-full bg-zinc-900 border-2 border-zinc-800 focus:border-primary/50 text-white rounded-[2rem] p-6 min-h-[220px] text-lg font-medium outline-none transition-all placeholder:text-zinc-800 resize-none"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full py-6 bg-primary hover:brightness-110 text-white rounded-3xl font-black text-xl flex items-center justify-center gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.3)] shadow-primary/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                Analysing Context...
              </>
            ) : (
              <>
                <Send size={20} />
                Submit and Proceed
              </>
            )}
          </button>
          
          <p className="text-center text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
            Average Response Time: <span className="text-primary">2.4 Hours</span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function NewTicketPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary w-12 h-12" />
      </div>
    }>
      <NewTicketContent />
    </Suspense>
  );
}
