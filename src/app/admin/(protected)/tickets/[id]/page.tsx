import { getTicketById } from '@/lib/actions/tickets';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  User, 
  ShieldCheck,
  Calendar,
  MoreHorizontal,
  UserRoundCheck
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CommentForm from '@/components/admin/CommentForm';
import ResolveTicketButton from '@/components/admin/ResolveTicketButton';
import { Toaster } from 'sonner';

import QuickResolveButton from '@/components/admin/QuickResolveButton';
import ReopenTicketButton from '@/components/admin/ReopenTicketButton';
import AIAssistant from '@/components/admin/AIAssistant';
import TakeOverButton from '@/components/admin/TakeOverButton';
import HandlingStatusBadge from '@/components/public/HandlingStatusBadge';
import { getSessionUser } from '@/lib/auth';

interface PageProps {
  params: Promise<{ id: string }>;
}

import { prisma } from '@/lib/prisma';

export default async function TicketDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getSessionUser();
  const { ticket, error } = await getTicketById(id);

  if (error || !ticket) {
    notFound();
  }

  const isResolved = ticket.status === 'RESOLVED';

  const pastTickets = await prisma.ticket.findMany({
    where: { 
      clientId: ticket.clientId,
      id: { not: ticket.id }
    },
    orderBy: { createdAt: 'desc' },
    take: 3
  });

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100 font-sans pb-20">
      <Toaster position="top-right" expand={false} richColors theme="dark" />
      
      {/* Top Navigation Bar */}
      <div className="sticky top-0 z-10 backdrop-blur-md bg-[#0a0a0b]/80 border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link 
            href="/admin/tickets" 
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm font-medium group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Queue
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900 border border-zinc-700/50 rounded-full">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">UID</span>
              <span className="text-[10px] font-mono font-black text-primary tracking-tighter uppercase">{ticket.id.slice(-8)}</span>
            </div>
            <div className="h-4 w-[1px] bg-zinc-800" />
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
              ticket.priority === 'URGENT' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
              ticket.priority === 'HIGH' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
              'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
            }`}>
              {ticket.priority} Priority
            </span>
            <div className="h-4 w-[1px] bg-zinc-800" />
            <div className="flex items-center gap-2">
              <HandlingStatusBadge type={ticket.handledBy} agentName={ticket.assignedTo?.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Main Content: Description & Communication */}
        <div className="lg:col-span-2 space-y-10">
          {/* Ticket Header Section */}
          <section>
            <h1 className="text-3xl font-bold text-white mb-4 leading-tight">{ticket.title}</h1>
            <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-primary/50" />
               <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
            </div>
          </section>

          {/* Communication Timeline */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                Communication History
                <span className="text-xs font-normal text-zinc-500 bg-zinc-800/50 px-2 py-0.5 rounded-full">
                  {ticket.comments.length} events
                </span>
              </h2>
            </div>

            <div className="space-y-6">
              {ticket.comments.map((comment) => (
                <div 
                  key={comment.id} 
                  className="flex flex-col"
                >
                  {comment.isInternal ? (
                    <div className="w-full bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5 relative overflow-hidden shadow-lg">
                      <div className="absolute top-0 right-0 p-2">
                        <Lock size={12} className="text-amber-500/30" />
                      </div>
                      <div className="flex items-center justify-between mb-3 border-b border-amber-500/10 pb-2">
                        <div className="flex items-center gap-2 text-amber-500 font-bold text-[10px] uppercase tracking-[0.2em]">
                          Internal Note
                        </div>
                        <span className="text-zinc-500 text-[10px] font-medium">{new Date(comment.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-zinc-200 text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                      <div className="mt-4 flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                          <ShieldCheck size={12} />
                        </div>
                        <span className="text-[10px] font-bold text-amber-500/80 uppercase tracking-widest">{comment.author.name}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-4 w-full group">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 group-hover:border-indigo-500/50 transition-colors">
                        <User size={20} />
                      </div>
                      <div className="flex-grow space-y-1">
                        <div className="flex items-baseline gap-3">
                          <span className="text-sm font-bold text-white">{comment.author.name}</span>
                          <span className="text-[10px] text-zinc-500">{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="bg-zinc-800/50 border border-zinc-800 rounded-2xl rounded-tl-none p-4 text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                          {comment.content}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Response Form */}
          {!isResolved ? (
            <section className="pt-6 border-t border-zinc-800">
              <CommentForm ticketId={ticket.id} />
            </section>
          ) : (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 flex items-center gap-4 text-emerald-400">
              <CheckCircle2 size={24} />
              <p className="text-sm font-medium">This ticket is resolved. No further replies are needed.</p>
            </div>
          )}
        </div>

        {/* Sidebar: Metadata & Actions */}
        <div className="space-y-6 sticky top-24 h-max">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-xl">
            <div>
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Client Details</h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-white font-bold">{ticket.client.name}</p>
                  <p className="text-zinc-500 text-xs">{ticket.client.email}</p>
                </div>
              </div>
            </div>

            {pastTickets && pastTickets.length > 0 && (
              <>
                <div className="h-[1px] bg-zinc-800" />
                <div>
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Client History</h3>
                  <div className="space-y-3">
                    {pastTickets.map(pt => (
                       <Link key={pt.id} href={`/admin/tickets/${pt.id}`} target="_blank" className="block bg-zinc-950/50 hover:bg-zinc-800/50 border border-zinc-800/50 hover:border-primary/50 transition-all rounded-xl p-3 group/hist">
                         <div className="flex items-center justify-between mb-1">
                           <span className={`text-[9px] font-black uppercase tracking-widest ${pt.status === 'RESOLVED' ? 'text-emerald-500' : 'text-amber-500'}`}>{pt.status}</span>
                           <span className="text-[9px] text-zinc-600 font-medium">{new Date(pt.createdAt).toLocaleDateString('en-GB')}</span>
                         </div>
                         <p className="text-xs font-bold group-hover/hist:text-primary transition-colors text-zinc-300 line-clamp-1">{pt.title}</p>
                       </Link>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="h-[1px] bg-zinc-800" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Created</p>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Calendar size={14} className="text-zinc-500" />
                  <span className="text-xs">{new Date(ticket.createdAt).toLocaleDateString('en-GB')}</span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Assigned Support</p>
                <div className="flex items-center gap-2 text-zinc-300">
                  <ShieldCheck size={14} className="text-primary" />
                  <span className="text-xs font-medium">{ticket.assignedTo?.name || 'Unassigned'}</span>
                </div>
              </div>
            </div>
          </div>

          {!isResolved && <AIAssistant ticketId={ticket.id} />}

          <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-primary/5 border border-zinc-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <ShieldCheck size={80} className="text-primary" />
            </div>
            
            <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-5 text-center">Protocol Actions</h3>
            
            <div className="space-y-4 relative z-10">
              {isResolved ? (
                <ReopenTicketButton ticketId={ticket.id} />
              ) : (
                <>
                  <ResolveTicketButton ticketId={ticket.id} />
                  
                  <div className="flex items-center gap-3 py-1">
                    <div className="h-[1px] flex-grow bg-zinc-800" />
                    <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-2">Manual Path</span>
                    <div className="h-[1px] flex-grow bg-zinc-800" />
                  </div>

                  <QuickResolveButton ticketId={ticket.id} />

                  {user?.role === 'ADMIN' && ticket.assignedToId !== user.id && (
                    <>
                      <div className="flex items-center gap-3 py-1">
                        <div className="h-[1px] flex-grow bg-zinc-800" />
                        <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-2">Authority Override</span>
                        <div className="h-[1px] flex-grow bg-zinc-800" />
                      </div>
                      <TakeOverButton ticketId={ticket.id} />
                    </>
                  )}
                </>
              )}
              
              {isResolved && ticket.resolvedAt && (
                 <div className="pt-2 text-center animate-in fade-in slide-in-from-bottom-2 duration-700">
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                      Resolution Loop Sealed
                    </p>
                    <p className="text-[9px] text-zinc-600 font-medium mt-1 uppercase">
                      {new Date(ticket.resolvedAt).toLocaleString()}
                    </p>
                 </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
