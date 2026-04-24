'use client';

import { useState, useEffect } from 'react';
import { updateSystemConfig } from '@/lib/actions/config';
import { toast } from 'sonner';
import { ShieldCheck, Cpu, Clock, Bell, Webhook, Loader2, Save } from 'lucide-react';

interface ConfigFormProps {
  initialConfig: {
    aiConfidenceThreshold: number;
    autoCloseDays: number;
    slaWarningHours: number;
    webhookUrl: string | null;
  };
}

export default function GlobalConfigForm({ initialConfig }: ConfigFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateSystemConfig(formData);
    if (res.success) {
      toast.success('Global policy synchronized successfully');
    } else {
      toast.error(res.error || 'Update failed');
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
        
        {/* AI DEFLECTION POLICY */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-[3rem] space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Cpu size={120} className="text-indigo-500" />
          </div>
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20">
                <Cpu size={24} />
             </div>
             <div>
                <h3 className="text-lg font-black text-white">AI Deflection Engine</h3>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Confidence Threshold %</p>
             </div>
          </div>
          <div className="space-y-4 relative z-10 pt-4">
             <input 
               type="range" 
               name="aiConfidenceThreshold"
               min="0" 
               max="1" 
               step="0.05"
               defaultValue={initialConfig.aiConfidenceThreshold}
               className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
             />
             <div className="flex justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">
                <span>0% Accuracy (Unsafe)</span>
                <span>100% Accuracy (Strict)</span>
             </div>
             <p className="text-xs text-zinc-500 leading-relaxed font-medium">
               Determines the minimum confidence required for the AI to respond automatically. Higher values favor human accuracy over speed.
             </p>
          </div>
        </div>

        {/* SLA & URGENCY POLICY */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-[3rem] space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Clock size={120} className="text-amber-500" />
          </div>
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                <Clock size={24} />
             </div>
             <div>
                <h3 className="text-lg font-black text-white">Urgency & SLA Targets</h3>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Global Warning Threshold</p>
             </div>
          </div>
          <div className="grid grid-cols-2 gap-4 relative z-10 pt-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest pl-1">SLA Warning (Hrs)</label>
              <input 
                type="number" 
                name="slaWarningHours"
                defaultValue={initialConfig.slaWarningHours}
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm font-bold text-white focus:border-amber-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest pl-1">Auto-Close (Days)</label>
              <input 
                type="number" 
                name="autoCloseDays"
                defaultValue={initialConfig.autoCloseDays}
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm font-bold text-white focus:border-amber-500 outline-none transition-all"
              />
            </div>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed font-medium">
             Tickets exceeding the SLA threshold will be visually flagged as &quot;Overdue&quot; for high-priority escalation.
          </p>
        </div>

        {/* WEBHOOKS & INTEGRATIONS */}
        <div className="md:col-span-2 bg-zinc-900/50 border border-zinc-800 p-8 rounded-[3rem] space-y-6 relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Webhook size={120} className="text-emerald-500" />
          </div>
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                <Webhook size={24} />
             </div>
             <div>
                <h3 className="text-lg font-black text-white">External Webhooks</h3>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Global Post-back Endpoint</p>
             </div>
          </div>
          <div className="space-y-2 relative z-10 pt-4">
             <input 
               type="url" 
               name="webhookUrl"
               placeholder="https://api.thirdparty.com/webhook"
               defaultValue={initialConfig.webhookUrl || ''}
               className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-sm font-medium text-white focus:border-emerald-500 outline-none transition-all placeholder:text-zinc-800"
             />
             <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest pt-2 flex items-center gap-2">
               <ShieldCheck size={12} className="text-emerald-500" /> All events (New Ticket, Resolution, Feedback) are streamed to this URL.
             </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-10 py-5 bg-gradient-to-br from-indigo-600 to-indigo-700 hover:brightness-110 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] flex items-center gap-3 shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          Synchronize Policy
        </button>
      </div>
    </form>
  );
}
