'use client';

import { ShieldAlert, Ticket, BarChart3, Users, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/lib/actions/auth';

interface SidebarProps {
  user: {
    name: string | null;
    role: string;
  };
}

export default function AdminSidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = user.role === 'ADMIN';

  const navLinks = [
    { href: '/admin/tickets', label: isAdmin ? 'Global Queue' : 'My Assignments', icon: Ticket },
    { href: '/admin/analytics', label: 'Performance BI', icon: BarChart3 },
    ...(isAdmin ? [
      { href: '/admin/settings/employees', label: 'Staff Operations', icon: Users },
      { href: '/admin/settings', label: 'Global Policy', icon: Settings, exact: true },
    ] : []),
  ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-zinc-800/50 bg-[#07070a] backdrop-blur-xl">
      {/* Brand - Unified Staff Portal */}
      <div className="p-6 border-b border-zinc-800/50">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500 ${
            isAdmin 
            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-emerald-500/5' 
            : 'bg-primary/10 text-primary border border-primary/20 shadow-primary/5'
          }`}>
            <LayoutDashboard size={22} className="group-hover:rotate-12 transition-transform" />
          </div>
          <div>
            <h2 className="text-[15px] font-black tracking-tight text-white leading-tight">Staff Portal</h2>
            <p className={`text-[9px] font-black uppercase tracking-[0.25em] mt-0.5 ${isAdmin ? 'text-emerald-500/80' : 'text-primary/80'}`}>
              {user.role} Command
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {navLinks.map((link) => {
          const active = isActive(link.href, (link as any).exact);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-[13px] font-bold transition-all duration-300 group relative border ${
                active
                  ? `${isAdmin ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'bg-primary/10 text-primary border-primary/20 shadow-lg shadow-primary/5'}`
                  : 'text-zinc-500 hover:text-zinc-200 border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <link.icon size={18} className={`transition-all duration-300 ${
                active 
                ? (isAdmin ? 'text-emerald-500 scale-110' : 'text-primary scale-110') 
                : 'text-zinc-600 group-hover:text-zinc-300'
              }`} />
              <span className="relative z-10">{link.label}</span>
              
              {active && (
                <div className={`absolute right-3 w-1.5 h-1.5 rounded-full ${isAdmin ? 'bg-emerald-500 animate-pulse' : 'bg-primary animate-pulse'}`} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Session Info */}
      <div className="p-4 border-t border-zinc-800/50 space-y-4">
        <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-zinc-900/30 border border-zinc-800/50 backdrop-blur-sm group transition-all hover:border-zinc-700">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-black transition-all ${
            isAdmin 
            ? 'bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white' 
            : 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white'
          }`}>
            {user.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0 pr-2">
            <p className="text-[12px] font-black text-white truncate leading-none">{user.name}</p>
            <p className={`text-[8px] font-black uppercase tracking-widest mt-1.5 ${isAdmin ? 'text-emerald-500/60' : 'text-primary/60'}`}>
              Identity Verified
            </p>
          </div>
        </div>

        <form action={logoutAction} className="px-1">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[11px] font-black uppercase tracking-[0.15em] text-zinc-600 hover:text-red-400 hover:bg-red-500/5 transition-all active:scale-[0.97]"
          >
            <LogOut size={14} className="opacity-50 group-hover:opacity-100" />
            Terminate Session
          </button>
        </form>
      </div>
    </aside>
  );
}
