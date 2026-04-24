import Link from 'next/link';
import { 
  ShieldCheck, 
  LifeBuoy, 
  Zap, 
  LayoutDashboard, 
  BarChart3,
  ArrowRight,
  Users,
  Lock,
  Terminal,
  ShieldAlert
} from 'lucide-react';
import { getOrganization } from '@/lib/actions/settings';

export default async function LandingPage() {
  const org = await getOrganization();

  return (
    <div className="min-h-screen bg-[#07070a] text-zinc-100 selection:bg-primary/30 relative overflow-hidden flex flex-col">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-15%] w-[50%] h-[50%] bg-primary/15 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-[-20%] right-[-15%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-[30%] h-[30%] bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 md:px-10 py-8 border-b border-zinc-800/30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-indigo-700 flex items-center justify-center shadow-lg shadow-primary/25">
              <ShieldCheck className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight">{org?.name || 'Support Nexus'}</h1>
              <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.3em]">Intelligent Support Platform</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Core Systems Operational</span>
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-6 py-16 lg:py-24">
        <div className="max-w-6xl w-full space-y-20">
          
          {/* Title */}
          <div className="text-center space-y-6 max-w-3xl mx-auto">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.95] text-white">
              The Evolution of{' '}
              <span className="bg-gradient-to-r from-primary via-indigo-400 to-accent bg-clip-text text-transparent italic">
                Support
              </span>{' '}
              Workflows.
            </h2>
            <p className="text-zinc-500 text-lg md:text-xl font-medium max-w-xl mx-auto leading-relaxed">
              AI-first responder triage with least-loaded human agent escalation. 
              Enterprise-grade performance management and global policy control.
            </p>
          </div>

          {/* TRIPLE PORTAL DASHBOARD */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl mx-auto">

            {/* MASTER ADMIN PANEL (New Separate Button/Card) */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-[2.5rem] p-8 space-y-8 relative overflow-hidden group hover:border-emerald-500/40 transition-all duration-500 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shadow-lg group-hover:scale-110 transition-transform duration-500">
                    <ShieldAlert size={28} />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-lg shadow-emerald-500/5">
                    <Terminal size={10} className="text-emerald-500" />
                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Root Console</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight">Admin Console</h3>
                  <p className="text-zinc-500 font-medium text-sm leading-relaxed">
                    Global policy configuration, staff management, and system-wide analytics.
                  </p>
                </div>
              </div>

              <Link
                href="/admin/login"
                className="relative z-10 w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.97] shadow-[0_0_20px_rgba(16,185,129,0.2)]"
              >
                Launch Admin Panel <ArrowRight size={14} />
              </Link>
            </div>

            {/* STAFF PORTAL (For Agents) */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-[2.5rem] p-8 space-y-8 relative overflow-hidden group hover:border-primary/40 transition-all duration-500 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-lg group-hover:scale-110 transition-transform duration-500">
                    <LayoutDashboard size={28} />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
                    <Lock size={10} className="text-primary" />
                    <span className="text-[8px] font-black text-primary uppercase tracking-widest">Identity Verified</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight">Staff Portal</h3>
                  <p className="text-zinc-500 font-medium text-sm leading-relaxed">
                    Personal assignment queue, AI-assisted resolution, and collaborative workspace.
                  </p>
                </div>
              </div>

              <Link
                href="/admin/login"
                className="relative z-10 w-full py-4 bg-primary hover:brightness-110 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.97] shadow-[0_0_20px_rgba(99,102,241,0.2)]"
              >
                Launch Staff Portal <ArrowRight size={14} />
              </Link>
            </div>

            {/* CLIENT SUPPORT HUB */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-[2.5rem] p-8 space-y-8 relative overflow-hidden group hover:border-zinc-700 transition-all duration-500 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-100/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center text-zinc-300 group-hover:bg-zinc-100 group-hover:text-black transition-all duration-300 shadow-lg">
                    <LifeBuoy size={28} />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700">
                    <Zap size={10} className="text-zinc-400" />
                    <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">AI Enabled</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight">Support Hub</h3>
                  <p className="text-zinc-500 font-medium text-sm leading-relaxed">
                    Immediate resolution via AI first-responders and direct human escalation.
                  </p>
                </div>
              </div>

              <Link
                href="/login"
                className="relative z-10 w-full py-4 bg-white hover:bg-zinc-200 text-black rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.97] shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                Open Support Hub <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-10 text-center text-[10px] font-black text-zinc-800 uppercase tracking-[0.6em] border-t border-zinc-900/50">
        © 2026 {org?.name || 'Support Nexus'} • Enterprise Intelligence Nexus
      </footer>
    </div>
  );
}
