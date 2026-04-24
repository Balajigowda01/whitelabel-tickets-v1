import { Sparkles, User, ShieldAlert, Clock } from 'lucide-react';

interface HandlingStatusBadgeProps {
  type: 'AI' | 'AGENT' | 'ADMIN';
  agentName?: string | null;
  isQueued?: boolean;
}

/**
 * Requirement: Role-Specific Status Display (Vercel Ready)
 * Provides real-time visibility into who is currently managing the ticket.
 * Added support for 'Queued' states when assignment is pending.
 */
export default function HandlingStatusBadge({ type, agentName, isQueued }: HandlingStatusBadgeProps) {
  if (isQueued) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-zinc-800/50 border border-zinc-700/50 rounded-2xl text-zinc-400 text-sm font-semibold animate-pulse">
        <Clock size={16} />
        <span>⏳ Awaiting System Assignment...</span>
      </div>
    );
  }

  if (type === 'AI') {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400 text-sm font-semibold animate-pulse shadow-[0_0_15px_-5px_rgba(99,102,241,0.3)]">
        <Sparkles size={16} className="text-indigo-400" />
        <span>✨ AI Assistant is searching for answers...</span>
      </div>
    );
  }

  if (type === 'ADMIN') {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 text-sm font-semibold shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]">
        <ShieldAlert size={16} className="text-emerald-400" />
        <span>🛡️ System Admin has joined the chat...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-500 text-sm font-semibold shadow-[0_0_15px_-5px_rgba(245,158,11,0.3)]">
      <User size={16} className="text-amber-500" />
      <span>👨‍💻 Agent {agentName || 'Operative'} is assisting you...</span>
    </div>
  );
}
