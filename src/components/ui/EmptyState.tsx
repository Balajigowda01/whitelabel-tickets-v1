import React from 'react';
import { Search, Inbox, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  type?: 'search' | 'inbox' | 'ai';
}

export default function EmptyState({ title, description, type = 'inbox' }: EmptyStateProps) {
  const icons = {
    search: <Search size={48} className="text-zinc-700" />,
    inbox: <Inbox size={48} className="text-zinc-700" />,
    ai: <Sparkles size={48} className="text-primary/50" />
  };

  return (
    <div className="flex flex-col items-center justify-center p-20 text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 rounded-[3rem] bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner">
        {icons[type]}
      </div>
      <div className="max-w-xs space-y-2">
        <h3 className="text-xl font-black text-white tracking-tight">{title}</h3>
        <p className="text-zinc-500 text-sm font-medium leading-relaxed italic">{description}</p>
      </div>
    </div>
  );
}
