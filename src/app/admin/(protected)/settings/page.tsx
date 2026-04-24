import { getSystemConfig } from '@/lib/actions/config';
import { ShieldAlert, BookOpen, Bell, Zap } from 'lucide-react';
import GlobalConfigForm from '@/components/admin/GlobalConfigForm';

export default async function GeneralSettingsPage() {
  const config = await getSystemConfig();

  return (
    <div className="min-h-screen bg-[#07070a] p-6 lg:p-10 text-white font-sans selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-16 py-8">
        
        {/* Header */}
        <header className="space-y-4">
          <div className="flex items-center gap-3 px-4 py-2 bg-indigo-500/5 border border-indigo-500/10 rounded-full w-fit">
            <ShieldAlert size={14} className="text-indigo-500" />
            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.25em]">Master Control Plane</span>
          </div>
          <div className="space-y-1">
            <h1 className="text-5xl font-black tracking-tighter text-white">Global Policy Engine</h1>
            <p className="text-zinc-500 text-lg font-medium max-w-xl leading-relaxed">
              Configure the intelligent backbone of your support infrastructure. 
              Determine AI autonomy, response timelines, and external event streams.
            </p>
          </div>
        </header>

        {/* Feature Highlights Group */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-zinc-800/50 rounded-[2.5rem] bg-zinc-900/20 backdrop-blur-3xl divide-y md:divide-y-0 md:divide-x divide-zinc-800/50">
          <div className="p-8 space-y-3">
             <BookOpen size={20} className="text-indigo-500" />
             <h4 className="text-xs font-black uppercase tracking-widest text-zinc-300">Policy Sovereignty</h4>
             <p className="text-[11px] text-zinc-600 font-medium leading-relaxed italic">Changes applied globally across all active and future support sessions.</p>
          </div>
          <div className="p-8 space-y-3">
             <Bell size={20} className="text-amber-500" />
             <h4 className="text-xs font-black uppercase tracking-widest text-zinc-300">SLA Enforcement</h4>
             <p className="text-[11px] text-zinc-600 font-medium leading-relaxed italic">Intelligent flagging of tickets exceeding the warning threshold.</p>
          </div>
          <div className="p-8 space-y-3">
             <Zap size={20} className="text-emerald-500" />
             <h4 className="text-xs font-black uppercase tracking-widest text-zinc-300">Atomic Sync</h4>
             <p className="text-[11px] text-zinc-600 font-medium leading-relaxed italic">Real-time persistence across the entire distributed stack.</p>
          </div>
        </div>

        {/* Configuration Form Section */}
        <div className="space-y-8">
           <div className="flex items-center gap-4">
              <div className="h-[1px] flex-1 bg-zinc-900" />
              <span className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.4em]">Policy Parameters</span>
              <div className="h-[1px] flex-1 bg-zinc-900" />
           </div>
           
           <GlobalConfigForm initialConfig={config} />
        </div>

        <footer className="pt-12 text-center">
           <p className="text-[9px] font-black text-zinc-800 uppercase tracking-[0.5em]">
             Authorized Root Session • Nexus Core v11.0
           </p>
        </footer>
      </div>
    </div>
  );
}
