import { getOrganization } from '@/lib/actions/settings';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, History, LogOut } from 'lucide-react';

export default async function ClientDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const org = await getOrganization();

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white selection:bg-primary/30">
      {/* Dynamic Branding Header */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-zinc-950/70 border-b border-zinc-800/50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            {org?.logoUrl ? (
              <div className="relative w-10 h-10 overflow-hidden rounded-xl border border-zinc-700 group-hover:border-primary transition-colors">
                 <Image 
                  src={org.logoUrl} 
                  alt={org.name} 
                  fill 
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-10 flex items-center justify-center bg-primary/10 rounded-xl border border-primary/20 text-primary">
                <ShieldCheck size={24} />
              </div>
            )}
            <div className="hidden sm:block">
              <h2 className="text-lg font-black tracking-tighter leading-none">{org?.name || 'Support Nexus'}</h2>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-1">Client Operations</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
             <Link 
              href="/dashboard"
              className="p-3 text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 rounded-2xl transition-all hover:bg-zinc-800"
              title="Ticket History"
             >
                <History size={18} />
             </Link>
             <Link 
              href="/"
              className="p-3 text-red-400 hover:text-red-300 bg-red-500/5 border border-red-500/10 rounded-2xl transition-all hover:bg-red-500/10"
              title="Exit Portal"
             >
                <LogOut size={18} />
             </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {children}
      </main>

      {/* Persistence Branding Footer */}
      <footer className="py-20 px-6 border-t border-zinc-900 bg-zinc-950/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
           <div className="flex items-center gap-3 opacity-50 grayscale">
              {org?.logoUrl && (
                <Image src={org.logoUrl} alt={org.name} width={24} height={24} className="rounded-md" />
              )}
              <span className="text-xs font-black uppercase tracking-[0.3em]">{org?.name} Security System</span>
           </div>
           <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest text-center">
             Encrypted • Whitelabel Authorized • {new Date().getFullYear()}
           </p>
        </div>
      </footer>
    </div>
  );
}
