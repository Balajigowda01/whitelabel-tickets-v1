import { getTicketById } from '@/lib/actions/tickets';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Info, Reply, MessageSquare, Star } from 'lucide-react';
import CSATForm from '@/components/public/CSATForm';
import HandlingStatusBadge from '@/components/public/HandlingStatusBadge';

export default async function ClientTicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  const { ticket } = await getTicketById(id);

  if (!ticket) return notFound();

  // Filter out internal notes for the client view
  const publicComments = ticket.comments.filter(c => !c.isInternal);

  return (
    <div className="min-h-screen bg-zinc-950 p-6 sm:p-10 font-sans text-white">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest"
        >
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>
        
        <header className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-6 opacity-10">
             <Info size={100} />
           </div>
           <div className="relative z-10 space-y-4">
             <div className="flex flex-col md:flex-row md:items-center gap-4">
               <div className="flex items-center gap-4">
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                   ticket.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                   'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                 }`}>
                   {ticket.status}
                 </span>
                 <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                   UID {ticket.id.slice(-8).toUpperCase()}
                 </span>
               </div>
               <div className="hidden md:block h-4 w-[1px] bg-zinc-800" />
               <HandlingStatusBadge type={ticket.handledBy} agentName={ticket.assignedTo?.name} />
             </div>
             <h1 className="text-3xl font-black tracking-tight">{ticket.title}</h1>
             <p className="text-zinc-400 text-lg leading-relaxed">{ticket.description}</p>
           </div>
        </header>

        <section className="space-y-6">
          <h2 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2 px-2">
            <MessageSquare size={14} /> Communication History
          </h2>
          
          {publicComments.length === 0 ? (
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-10 text-center">
              <p className="text-zinc-500 font-medium">No replies yet. An agent will respond shortly.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {publicComments.map((comment) => (
                <div 
                  key={comment.id} 
                  className={`p-6 rounded-3xl border ${
                    comment.author.role === 'CLIENT' 
                      ? 'bg-zinc-900 border-zinc-800 ml-8 md:ml-24' 
                      : 'bg-primary/5 border-primary/20 mr-8 md:mr-24'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                      comment.author.role === 'CLIENT' ? 'text-zinc-500' : 'text-primary'
                    }`}>
                      {comment.author.role === 'CLIENT' ? 'You' : comment.author.name}
                    </span>
                    <span suppressHydrationWarning className="text-[10px] text-zinc-600 font-medium">{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-zinc-300">
                    {comment.content}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="pt-4">
          {ticket.status === 'RESOLVED' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              {ticket.rating ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col items-center text-center space-y-4">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star 
                        key={s} 
                        size={20} 
                        className={s <= (ticket.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-zinc-800'} 
                      />
                    ))}
                  </div>
                  <h3 className="text-lg font-bold text-white">Your Resolved Rating</h3>
                  <p className="text-zinc-500 text-sm italic italic tracking-tight font-medium max-w-sm">
                    "{ticket.feedback || 'No comments provided.'}"
                  </p>
                </div>
              ) : (
                <CSATForm ticketId={ticket.id} />
              )}
              
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-3xl p-4 text-center text-amber-500/80 text-[10px] font-black uppercase tracking-[0.2em]">
                 This ticket is resolved. Sending a reply will automatically reopen the case.
              </div>
            </div>
          )}
          
          <div className={`bg-zinc-900 border border-zinc-800 p-6 rounded-3xl mt-6 ${ticket.status === 'RESOLVED' ? 'opacity-50 hover:opacity-100 transition-opacity' : ''}`}>
             <form action={async (formData) => {
               'use server';
               const { addComment } = await import('@/lib/actions/comments');
               await addComment(formData);
             }} className="space-y-4">
               <input type="hidden" name="ticketId" value={ticket.id} />
               <input type="hidden" name="isInternal" value="false" />
               
               <textarea 
                 name="content"
                 placeholder="Reply to the agent..."
                 className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-white font-medium resize-none min-h-[120px] focus:border-primary outline-none transition-colors placeholder:text-zinc-600"
                 required
               />
               <button 
                 type="submit" 
                 className="w-full sm:w-auto px-8 py-4 bg-white text-zinc-950 font-black tracking-widest text-[10px] uppercase rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 ml-auto"
               >
                 <Reply size={16} /> Send Reply
               </button>
             </form>
          </div>
        </div>
      </div>
    </div>
  );
}
