'use client';

import dynamic from 'next/dynamic';
import { Ticket, CheckCircle, Clock, Star, Trophy, TrendingUp, Sparkles } from "lucide-react";
import { ChartSkeleton } from '@/components/ui/LoadingSkeleton';
import EmptyState from '@/components/ui/EmptyState';

const VolumeChart = dynamic(() => import('@/components/admin/Charts').then(mod => mod.VolumeChart), { 
  ssr: false,
  loading: () => <ChartSkeleton /> 
});

const StatusChart = dynamic(() => import('@/components/admin/Charts').then(mod => mod.StatusChart), { 
  ssr: false,
  loading: () => <ChartSkeleton />
});

interface AnalyticsDashboardProps {
  stats: any;
  agentPerformance?: any[];
  volumeTrend?: any[];
  statusDistribution?: any[];
}

export default function AnalyticsDashboard({ 
  stats, 
  agentPerformance = [], 
  volumeTrend = [], 
  statusDistribution = [] 
}: AnalyticsDashboardProps) {
  const hasData = stats.total > 0;

  if (!hasData) {
    return (
      <div className="py-20">
        <EmptyState 
          title="Intelligence Blackout" 
          description="The analytics engine has no historical data to synthesize. Deployment of the Master Seed is recommended."
          type="ai"
        />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card 
          title="Total Ticket Volume" 
          value={stats.total} 
          icon={<Ticket className="w-6 h-6 text-primary" />}
          description="Gross lifecycle accumulation"
        />
        <Card 
          title="Resolution Delta" 
          value={stats.resolved} 
          icon={<CheckCircle className="w-6 h-6 text-emerald-500" />}
          description={`${((stats.resolved / (stats.total || 1)) * 100).toFixed(0)}% Efficiency Rate`}
        />
        <Card 
          title="Avg. TTM (Resolution)" 
          value={`${stats.avgTimeHours}h`} 
          icon={<Clock className="w-6 h-6 text-amber-500" />}
          description="Standard turnaround metric"
        />
        <Card 
          title="Global CSAT" 
          value={`${stats.csat}/5`} 
          icon={<Star className="w-6 h-6 text-indigo-400" />}
          description="User satisfaction index"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <VolumeChart data={volumeTrend || []} />
        </div>
        <div>
          <StatusChart data={statusDistribution || []} />
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="p-8 border-b border-zinc-800/50 flex items-center justify-between bg-zinc-900/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
               <Trophy className="w-6 h-6 text-primary" />
            </div>
            <div>
               <h2 className="text-xl font-black text-white tracking-tight">Staff Effectiveness</h2>
               <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Performance Leaderboard</p>
            </div>
          </div>
          <div className="px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-full">
             <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
        </div>
        
        {agentPerformance.length === 0 ? (
          <div className="p-20 text-center text-zinc-600 font-bold uppercase text-[11px] tracking-widest">
            No active operatives detected.
          </div>
        ) : (
          <div className="overflow-x-auto pb-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/30">
                  <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Operative</th>
                  <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Resolved</th>
                  <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">CSAT</th>
                  <th className="px-8 py-6 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Execution Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/30">
                {agentPerformance.map((agent: any) => {
                  const effectiveness = agent.total > 0 
                    ? Math.round((agent.resolved / agent.total) * 100) 
                    : 0;
                  
                  return (
                    <tr key={agent.id} className="hover:bg-white/[0.02] transition-all group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-black text-zinc-300">
                              {agent.name.charAt(0)}
                           </div>
                           <span className="text-zinc-200 font-bold group-hover:text-primary transition-colors">{agent.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-zinc-400 text-center font-mono">{agent.resolved}</td>
                      <td className="px-8 py-6 text-center">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/5 rounded-full border border-amber-500/10">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="text-sm font-black text-amber-500">{agent.avgRating}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-zinc-400">
                        <div className="flex items-center gap-4">
                          <div className="flex-1 h-2 bg-zinc-950 rounded-full overflow-hidden w-32 border border-zinc-800/50">
                            <div 
                              className="h-full bg-gradient-to-r from-primary to-indigo-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                              style={{ width: `${effectiveness}%` }}
                            />
                          </div>
                          <span className="text-xs font-black text-zinc-300 w-8">{effectiveness}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Card({ title, value, icon, description }: { title: string; value: string | number; icon: React.ReactNode; description: string }) {
  return (
    <div className="bg-zinc-900/40 border border-zinc-800 p-8 rounded-[2.5rem] space-y-4 hover:border-primary/30 transition-all duration-500 group shadow-2xl relative overflow-hidden backdrop-blur-md">
      <div className="flex items-center justify-between relative z-10">
        <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 group-hover:border-primary/20 group-hover:bg-primary/5 transition-all shadow-inner">
          {icon}
        </div>
        <span className="text-4xl font-black text-white tracking-tighter">{value}</span>
      </div>
      <div className="relative z-10">
        <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">{title}</h3>
        <p className="text-[11px] text-zinc-600 font-bold mt-1 uppercase italic tracking-tighter">{description}</p>
      </div>
      
      {/* Decorative Glow */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity text-white">
        {icon}
      </div>
    </div>
  );
}
