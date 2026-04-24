import { getEmployees } from '@/lib/actions/employees';
import { ShieldCheck, UserPlus, Briefcase, KeyRound, Trash2 } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { notFound } from 'next/navigation';
import AddEmployeeForm from '@/components/admin/AddEmployeeForm';
import AvailabilityToggle from '@/components/admin/AvailabilityToggle';
import DeleteEmployeeButton from '@/components/admin/DeleteEmployeeButton';

export default async function EmployeesSettingsPage() {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return notFound();

  const { employees } = await getEmployees();

  return (
    <div className="min-h-screen bg-[#0a0a0b] p-6 lg:p-10 text-white font-sans">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="space-y-2 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
            <ShieldCheck size={12} /> Root Access Required
          </div>
          <h1 className="text-4xl font-black tracking-tight">Staff Operations</h1>
          <p className="text-zinc-500 font-medium max-w-lg">Manage support agents, review their current Active Queue loads, and provision new administrative access.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 border-b border-zinc-800 pb-2">Active Roster & Load</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {employees.map((emp) => (
                <div key={emp.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden group hover:border-primary/50 transition-colors">
                   <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                     <Briefcase size={80} className="text-primary" />
                   </div>
                   <div className="flex justify-between items-start mb-4 relative z-10">
                     <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${emp.role === 'ADMIN' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-primary/10 text-primary'}`}>
                       {emp.role}
                     </span>
                     {emp.role === 'AGENT' && (
                       <div className="flex flex-col items-end gap-2">
                         <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${emp.activeTicketCount > 3 ? 'bg-red-500/10 text-red-500' : 'bg-zinc-800 text-zinc-400'}`}>
                           {emp.activeTicketCount} Active Cases
                         </span>
                         <div className="flex gap-2">
                           <AvailabilityToggle userId={emp.id} initialStatus={emp.isAvailable} />
                           <DeleteEmployeeButton userId={emp.id} currentUserId={user.id} />
                         </div>
                       </div>
                     )}
                   </div>
                   <h3 className="text-xl font-bold tracking-tight text-zinc-100">{emp.name}</h3>
                   <p className="text-xs text-zinc-500 font-medium mt-1">{emp.email}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sticky top-10">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-6 flex items-center gap-2">
                <UserPlus size={14} className="text-primary" /> Provision New Agent
              </h2>
              <AddEmployeeForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
