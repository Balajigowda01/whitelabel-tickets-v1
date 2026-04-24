'use client';

import { useState } from 'react';
import { addEmployee } from '@/lib/actions/employees';
import { Loader2, Plus, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function AddEmployeeForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'AGENT' | 'ADMIN'>('AGENT');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('role', role);

    const result = await addEmployee(formData);
    
    if (result.success) {
      toast.success(`${role} provisioned successfully!`);
      setName('');
      setEmail('');
      setPassword('');
    } else {
      toast.error(result.error);
    }
    
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Full Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Agent John"
          required
          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-xl p-3 text-sm font-medium outline-none transition-all placeholder:text-zinc-700"
        />
      </div>
      
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Corporate Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="john@nexus.com"
          required
          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-xl p-3 text-sm font-medium outline-none transition-all placeholder:text-zinc-700"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Initial Passphrase</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-xl p-3 text-sm font-medium outline-none transition-all placeholder:text-zinc-700"
        />
      </div>

      <div className="space-y-1.5 pb-2">
        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Authorization Tier</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as 'AGENT' | 'ADMIN')}
          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary/50 text-white rounded-xl p-3 text-sm font-medium outline-none transition-all"
        >
          <option value="AGENT">Support Agent (Level 1)</option>
          <option value="ADMIN">Administrator (Root)</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-primary hover:brightness-110 text-white rounded-xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={16} /> Deploy Operative</>}
      </button>
    </form>
  );
}
