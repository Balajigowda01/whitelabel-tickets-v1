import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Plus, Ticket, ArrowRight, LogOut } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getOrganization } from '@/lib/actions/settings';
import { getClientSession, clientLogoutAction } from '@/lib/actions/auth';

export default async function ClientDashboard() {
  const user = await getClientSession();
  const org = await getOrganization();

  // If not logged in, redirect to login
  if (!user) {
    redirect('/login');
  }

  const tickets = await prisma.ticket.findMany({
    where: { clientId: user.id },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="p-6 md:p-10 lg:p-20 font-sans min-h-screen bg-zinc-950 text-white">
      <div className="max-w-6xl mx-auto space-y-16">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 border-b border-zinc-900 pb-12">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-white tracking-tighter">My Tickets</h1>
            <p className="text-zinc-500 font-medium tracking-tight">
              Welcome back, <span className="text-primary font-bold">{user.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard/new"
              className="flex items-center justify-center gap-2 px-8 py-5 bg-primary text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:brightness-110 shadow-lg shadow-primary/20 transition-all active:scale-95 shrink-0"
            >
              <Plus size={20} />
              New Request
            </Link>
            <form action={clientLogoutAction}>
              <button 
                type="submit" 
                className="flex items-center gap-2 px-5 py-5 bg-zinc-900 border border-zinc-800 hover:border-red-500/30 text-zinc-400 hover:text-red-400 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all"
              >
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </header>

        <section>
          {tickets.length === 0 ? (
            <div className="bg-zinc-900/30 border border-zinc-800 border-dashed rounded-[3rem] p-24 text-center space-y-6">
              <div className="w-16 h-16 bg-zinc-900 rounded-3xl mx-auto flex items-center justify-center border border-zinc-800">
                <Ticket className="w-8 h-8 text-zinc-700" />
              </div>
              <div className="space-y-1">
                <p className="text-white font-bold text-xl uppercase tracking-tighter">No Tickets Yet</p>
                <p className="text-zinc-600 font-medium">You haven't submitted any support requests yet.</p>
              </div>
              <Link href="/dashboard/new" className="inline-flex items-center gap-2 text-primary text-xs font-black uppercase tracking-widest hover:gap-3 transition-all pt-4">
                Submit Your First Request <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tickets.map(ticket => (
                <Link href={`/dashboard/tickets/${ticket.id}`} key={ticket.id} className="block group">
                  <div className="bg-zinc-900/40 border border-zinc-800 group-hover:border-primary/50 group-hover:bg-zinc-800/80 p-8 rounded-[2rem] transition-all h-full flex flex-col cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-zinc-800 group-hover:bg-primary transition-colors" />
                    <div className="flex justify-between items-start mb-6">
                       <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${
                         ticket.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
                         ticket.status === 'IN_PROGRESS' ? 'bg-sky-500/10 text-sky-500 border border-sky-500/20' :
                         'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                       }`}>
                         {ticket.status.replace('_', ' ')}
                       </span>
                       <span className="text-[9px] font-mono font-black text-zinc-700 group-hover:text-zinc-500 transition-colors uppercase">
                          {ticket.id.slice(-8)}
                       </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2 leading-tight">{ticket.title}</h3>
                    <p className="text-sm text-zinc-500 font-medium line-clamp-3 flex-grow leading-relaxed">{ticket.description}</p>
                    <div className="mt-8 pt-6 border-t border-zinc-800 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 group-hover:text-white transition-colors">
                      View Details <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
