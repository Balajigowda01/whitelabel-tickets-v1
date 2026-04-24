import { getSessionUser } from '@/lib/auth';
import { ShieldAlert, Ticket, BarChart3, Users, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { logoutAction } from '@/lib/actions/auth';

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div 
        dangerouslySetInnerHTML={{ __html: "<script>window.location.href='/admin/login'</script>" }} 
      />
    );
  }

  const isAdmin = user.role === 'ADMIN';

  const mobileLinks = [
    { href: '/admin/tickets', label: 'Tickets', icon: Ticket },
    { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ...(isAdmin ? [
      { href: '/admin/settings/employees', label: 'Staff', icon: Users },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ] : []),
  ];

  return (
    <div className="flex bg-[#0a0a0b] min-h-screen text-white">
      {/* Desktop Sidebar (Client Component with active state) */}
      <AdminSidebar user={{ name: user.name || 'User', role: user.role }} />

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 w-full z-50 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className={isAdmin ? 'text-emerald-500' : 'text-primary'} />
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
              {user.name} <span className={isAdmin ? 'text-emerald-500' : 'text-primary'}>({user.role})</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            {mobileLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
                title={link.label}
              >
                <link.icon size={16} />
              </Link>
            ))}
            <form action={logoutAction}>
              <button type="submit" className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Sign Out">
                <LogOut size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full relative lg:ml-0 mt-14 lg:mt-0">
        {/* Top accent bar */}
        <div className={`h-1 w-full ${isAdmin ? 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500' : 'bg-gradient-to-r from-primary to-indigo-700'}`} />
        {children}
      </main>
    </div>
  );
}
