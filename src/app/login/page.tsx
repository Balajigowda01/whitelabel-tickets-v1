'use client';

import { useState } from 'react';
import { clientLoginAction } from '@/lib/actions/auth';
import { Loader2, LifeBuoy, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { Toaster } from 'sonner';

export default function ClientLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const result = await clientLoginAction(formData);

    if (result && !result.success) {
      toast.error(result.error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center p-6 font-sans selection:bg-primary/30 relative overflow-hidden">
      <Toaster position="top-center" theme="dark" richColors />
      
      {/* Background effects */}
      <div className="absolute top-[-15%] right-[-10%] w-[35%] h-[35%] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[35%] h-[35%] bg-accent/10 rounded-full blur-[120px]" />

      <div className="max-w-md w-full relative z-10">
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <LifeBuoy size={120} />
          </div>

          <div className="relative z-10 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
                <Lock size={12} className="text-primary" />
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Client Portal</span>
              </div>
              <h1 className="text-3xl font-black text-white tracking-tighter">Welcome Back</h1>
              <p className="text-sm text-zinc-500 font-medium">Sign in to track your support requests.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-2xl p-4 text-sm font-medium outline-none transition-all placeholder:text-zinc-700"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-2xl p-4 text-sm font-medium outline-none transition-all placeholder:text-zinc-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-primary hover:brightness-110 text-white rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(99,102,241,0.15)] disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : (
                  <>Sign In <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="h-[1px] flex-grow bg-zinc-800" />
              <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">New here?</span>
              <div className="h-[1px] flex-grow bg-zinc-800" />
            </div>

            <Link
              href="/register"
              className="w-full py-4 bg-zinc-950 border border-zinc-800 hover:border-primary/50 text-zinc-300 hover:text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
            >
              <UserPlus size={16} /> Create an Account
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/admin/login" className="text-[10px] font-black text-zinc-700 hover:text-zinc-400 uppercase tracking-[0.2em] transition-colors">
            Staff Portal →
          </Link>
        </div>
      </div>
    </div>
  );
}
