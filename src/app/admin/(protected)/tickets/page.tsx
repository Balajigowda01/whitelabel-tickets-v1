import { getTickets } from '@/lib/actions/tickets';
import { getSessionUser } from '@/lib/auth';
import { getSystemConfig } from '@/lib/actions/config';
import { AlertCircle } from 'lucide-react';
import TicketTable from '@/components/admin/TicketTable';
import { redirect } from 'next/navigation';

export default async function AdminTicketsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/admin/login');

  const [ticketsData, config] = await Promise.all([
    getTickets(user as any),
    getSystemConfig()
  ]);

  if (ticketsData.error) {
    return (
      <div className="p-8 text-center text-red-500 bg-zinc-950 min-h-screen flex flex-col items-center justify-center">
        <AlertCircle size={48} className="mb-4 opacity-50" />
        <h2 className="text-2xl font-black tracking-tight uppercase">System Error</h2>
        <p className="text-zinc-500 mt-2 font-medium">Unable to establish connection with core database.</p>
      </div>
    );
  }

  const tickets = ticketsData.tickets || [];

  return (
    <div className="min-h-screen bg-[#07070a] text-zinc-100 p-6 lg:p-10 font-sans selection:bg-indigo-500/30">
      {/* Header & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="space-y-1">
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/5 border border-indigo-500/10 rounded-full w-fit">
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${user.role === 'ADMIN' ? 'bg-emerald-500' : 'bg-primary'}`} />
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${user.role === 'ADMIN' ? 'text-emerald-500' : 'text-primary'}`}>
               {user.role === 'ADMIN' ? 'Operational Command' : 'Agent Workspace'}
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-white">Ticket Command</h1>
          <p className="text-zinc-500 font-medium max-w-sm">Manage, assign, and resolve customer support request volume in real-time.</p>
        </div>
      </div>

      {/* INTERACTIVE TABLE ENGINE & KPI CARDS */}
      <TicketTable 
        initialTickets={tickets} 
        currentUser={{ id: user.id, role: user.role }}
        slaWarningHours={config.slaWarningHours}
      />
      
      <div className="mt-16 text-center">
         <p className="text-[10px] font-black text-zinc-900 uppercase tracking-[0.6em]">
           End of Synchronized Stream • Secure Root Session
         </p>
      </div>
    </div>
  );
}
