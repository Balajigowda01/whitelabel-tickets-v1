import { getAnalyticsData } from '@/lib/actions/analytics';
import { getSessionUser } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ChartSkeleton } from '@/components/ui/LoadingSkeleton';
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard';
import { BarChart3, TrendingUp, ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function AdminAnalyticsPage() {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return notFound();

  const { stats, agentPerformance, volumeTrend, statusDistribution, error } = await getAnalyticsData();

  if (error) {
    return (
      <div className="p-8 text-center text-red-500 bg-zinc-950 min-h-screen flex flex-col items-center justify-center">
        <ShieldAlert size={48} className="mb-4 opacity-50" />
        <h2 className="text-2xl font-black tracking-tight uppercase">Data Link Failure</h2>
        <p className="text-zinc-500 mt-2 font-medium">The analytics engine could not synthesize current database aggregations.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100 p-6 lg:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Navigation Breadcrumb */}
        <Link 
          href="/admin/tickets" 
          className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Back to Command
        </Link>

        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-800">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full mb-2">
              <TrendingUp size={12} className="text-primary" />
              <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Operational Intelligence</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-white">System Insights</h1>
            <p className="text-zinc-500 font-medium max-w-xl">Deep-dive into performance metrics, agent effectiveness, and high-level resolution throughput across the entire ticketing ecosystem.</p>
          </div>
          
          <div className="flex items-center gap-4 bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
            <div className="p-2 bg-primary/10 rounded-xl">
              <BarChart3 size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Global Status</p>
              <p className="text-sm font-bold text-white uppercase">Engine Live</p>
            </div>
          </div>
        </header>

        {/* Analytics Components */}
        <AnalyticsDashboard 
          stats={stats}
          agentPerformance={agentPerformance}
          volumeTrend={volumeTrend}
          statusDistribution={statusDistribution}
        />

        {/* Footer Attribution */}
        <div className="pt-10 text-center border-t border-zinc-900">
          <p className="text-[10px] font-black text-zinc-800 uppercase tracking-[0.8em]">
            Support Nexus • Analytics Infrastructure v12.4
          </p>
        </div>
      </div>
    </div>
  );
}
