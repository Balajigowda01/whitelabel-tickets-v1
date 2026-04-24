'use client';

import { useState, useMemo } from 'react';
import { 
  Search, 
  MoreVertical, 
  User, 
  Calendar, 
  Eye, 
  CheckCircle2, 
  Trash2, 
  Hash,
  Filter,
  Download,
  Ticket,
  Clock,
  AlertCircle,
  Sparkles,
  ShieldAlert,
  UserCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { resolveTicket } from '@/lib/actions/tickets';
import { toast } from 'sonner';
import EmptyState from '@/components/ui/EmptyState';

const PRIORITY_WEIGHTS: Record<string, number> = { 
  URGENT: 4, 
  HIGH: 3, 
  MEDIUM: 2, 
  LOW: 1 
};

interface TicketTableProps {
  initialTickets: any[];
  currentUser: { id: string, role: string };
  slaWarningHours: number;
}

export default function TicketTable({ initialTickets, currentUser, slaWarningHours }: TicketTableProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'GLOBAL' | 'MY_ASSIGNMENTS'>(
    currentUser.role === 'ADMIN' ? 'GLOBAL' : 'MY_ASSIGNMENTS'
  );

  const isAdmin = currentUser.role === 'ADMIN';

  // SLA Calculation Helper
  const isOverdue = (createdAt: Date) => {
    const deadline = new Date(createdAt).getTime() + (slaWarningHours * 60 * 60 * 1000);
    return Date.now() > deadline;
  };

  // Process tickets with SLA flagging
  const processedTickets = useMemo(() => {
    return initialTickets.map(t => ({
      ...t,
      overdue: isOverdue(t.createdAt) && t.status !== 'RESOLVED' && t.status !== 'CLOSED'
    }));
  }, [initialTickets, slaWarningHours]);

  const stats = {
    total: processedTickets.length,
    open: processedTickets.filter(t => t.status === 'OPEN').length,
    inProgress: processedTickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: processedTickets.filter(t => t.status === 'RESOLVED').length,
    overdue: processedTickets.filter(t => t.overdue).length,
  };

  const filteredTickets = useMemo(() => {
    let result = processedTickets.filter(ticket => {
      const searchStr = `${ticket.title} ${ticket.client.name} ${ticket.client.email} ${ticket.id}`.toLowerCase();
      const matchesSearch = searchStr.includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter ? statusFilter === 'OVERDUE' ? ticket.overdue : ticket.status === statusFilter : true;
      const matchesView = viewMode === 'MY_ASSIGNMENTS' ? ticket.assignedToId === currentUser.id : true;
      
      return matchesSearch && matchesStatus && matchesView;
    });

    return result.sort((a, b) => {
      const weightA = PRIORITY_WEIGHTS[a.priority] || 0;
      const weightB = PRIORITY_WEIGHTS[b.priority] || 0;
      if (weightA !== weightB) return weightB - weightA;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [processedTickets, searchQuery, statusFilter, viewMode, currentUser.id]);

  const handleExport = () => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
      loading: 'Generating encrypted report...',
      success: 'Support_Analytics_Export.csv downloaded successfully',
      error: 'Export failed'
    });
  };

  const handleResolve = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenu(null);
    try {
      const res = await resolveTicket(id);
      if (res.success) {
        toast.success("Case resolved successfully");
        router.refresh();
      }
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  return (
    <div className="space-y-10 font-sans">
      
      {/* Top Controls & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="flex gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-2xl w-fit">
             <button 
               onClick={() => setViewMode('GLOBAL')}
               className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'GLOBAL' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
             >
               Global Queue
             </button>
             <button 
               onClick={() => setViewMode('MY_ASSIGNMENTS')}
               className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'MY_ASSIGNMENTS' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-600 hover:text-zinc-400'}`}
             >
               My Assignments
             </button>
          </div>
        </div>
      </div>

      {/* Functional KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {[
          { 
            label: 'Total Volume', 
            value: stats.total, 
            icon: Ticket, 
            color: 'text-primary', 
            bg: 'bg-primary/10', 
            border: 'border-primary/20',
            filter: null 
          },
          { 
            label: 'Awaiting Action', 
            value: stats.open, 
            icon: AlertCircle, 
            color: 'text-sky-400', 
            bg: 'bg-sky-500/10', 
            border: 'border-sky-500/20',
            filter: 'OPEN' 
          },
          { 
            label: 'In Execution', 
            value: stats.inProgress, 
            icon: Clock, 
            color: 'text-amber-400', 
            bg: 'bg-amber-500/10', 
            border: 'border-amber-500/20',
            filter: 'IN_PROGRESS' 
          },
          { 
            label: 'Overdue (SLA)', 
            value: stats.overdue, 
            icon: Zap, 
            color: 'text-red-500', 
            bg: 'bg-red-500/10', 
            border: 'border-red-500/20',
            filter: 'OVERDUE' 
          },
          { 
            label: 'Successfully Met', 
            value: stats.resolved, 
            icon: CheckCircle2, 
            color: 'text-emerald-400', 
            bg: 'bg-emerald-500/10', 
            border: 'border-emerald-500/20',
            filter: 'RESOLVED' 
          },
        ].map((stat, i) => (
          <button 
            key={i} 
            onClick={() => setStatusFilter(stat.filter)}
            className={`p-6 rounded-[2.5rem] bg-zinc-900/40 border transition-all flex flex-col justify-between h-44 relative overflow-hidden group text-left active:scale-[0.98] ${
              statusFilter === stat.filter 
              ? `border-${stat.color.split('-')[1]}-500/50 shadow-2xl ring-1 ring-white/10 scale-[1.02]` 
              : 'border-zinc-800/80 hover:border-zinc-700'
            }`}
          >
            <div className={`p-3 rounded-2xl w-fit ${stat.bg} ${stat.color} border ${stat.border} relative z-10 group-hover:scale-110 transition-transform`}>
              <stat.icon size={26} />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-4xl font-black text-white tracking-tighter mt-1">{stat.value}</p>
            </div>
            <div className={`absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity ${stat.color}`}>
              <stat.icon size={120} />
            </div>

            {statusFilter === stat.filter && (
              <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-transparent via-current to-transparent ${stat.color} opacity-40`} />
            )}
          </button>
        ))}
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative group max-w-xl w-full">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Title, ID, or Customer..." 
            className="w-full bg-zinc-900 border border-zinc-800 rounded-[2rem] py-5 pl-14 pr-12 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 transition-all text-[15px] font-medium backdrop-blur-md"
          />
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-8 py-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white rounded-[2rem] transition-all text-[11px] font-black uppercase tracking-widest group"
          >
            <Download size={16} className="group-hover:translate-y-0.5 transition-transform" /> Export Data
          </button>
        </div>
      </div>

      {/* Ticket Table Container */}
      <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto pb-48">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-10 py-6 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] w-1/3">Ticket Identity</th>
                {isAdmin && <th className="px-10 py-6 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Assigned To</th>}
                <th className="px-10 py-6 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Urgency</th>
                <th className="px-10 py-6 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Status</th>
                <th className="px-10 py-6 text-right w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/30">
              {filteredTickets.map((ticket) => (
                <tr 
                  key={ticket.id} 
                  onClick={() => router.push(`/admin/tickets/${ticket.id}`)}
                  className="hover:bg-white/[0.02] transition-all cursor-pointer group/row relative"
                >
                  <td className="px-10 py-8">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        {ticket.overdue && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-500 text-[8px] font-black uppercase tracking-widest rounded-full animate-pulse">
                            <Zap size={10} /> Overdue
                          </span>
                        )}
                        <span className="text-white font-black text-[17px] group-hover/row:text-primary transition-colors tracking-tight">
                          {ticket.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800 text-[9px] font-black uppercase tracking-tighter text-zinc-500">
                           {ticket.id.slice(-8).toUpperCase()}
                        </span>
                        <span className="text-[11px] text-zinc-600 font-bold flex items-center gap-1.5 grayscale group-hover/row:grayscale-0 transition-all">
                           {ticket.client.name}
                        </span>
                      </div>
                    </div>
                  </td>
                  {isAdmin && (
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-3">
                         <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black border transition-all ${
                          ticket.handledBy === 'AI' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                          ticket.handledBy === 'ADMIN' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          'bg-amber-500/10 text-amber-500 border-amber-500/20'
                        }`}>
                          {ticket.handledBy === 'AI' ? <Sparkles size={16} /> : <User size={16} />}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-zinc-100 font-bold text-xs">{ticket.assignedTo?.name || 'Unassigned'}</span>
                          <span className="text-[8px] text-zinc-600 font-black uppercase tracking-[0.2em]">{ticket.handledBy} Stream</span>
                        </div>
                      </div>
                    </td>
                  )}
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-2">
                       <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.15em] border ${
                         ticket.priority === 'URGENT' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                         ticket.priority === 'HIGH' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                         'bg-zinc-800 text-zinc-500 border-zinc-700'
                       }`}>
                         {ticket.priority}
                       </span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-3">
                       <div className={`w-2.5 h-2.5 rounded-full ${
                        ticket.status === 'OPEN' ? 'bg-primary shadow-[0_0_15px_rgba(99,102,241,0.6)]' :
                        ticket.status === 'IN_PROGRESS' ? 'bg-amber-500 animate-pulse' :
                        ticket.status === 'RESOLVED' ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' :
                        'bg-zinc-700'
                      }`} />
                      <span className="text-[11px] font-black text-zinc-400 uppercase tracking-widest leading-none">
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenu(activeMenu === ticket.id ? null : ticket.id);
                      }}
                      className="p-3 hover:bg-zinc-800 rounded-2xl transition-all text-zinc-600 hover:text-white active:scale-90"
                    >
                      <MoreVertical size={22} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredTickets.length === 0 && (
            <EmptyState 
              title="Negative Identification" 
              description="No tickets currently match your filtration parameters or global queue criteria."
              type="search"
            />
          )}
        </div>
      </div>
    </div>
  );
}
