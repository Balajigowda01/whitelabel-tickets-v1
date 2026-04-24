'use client';

import { useState } from 'react';
import { deleteEmployee } from '@/lib/actions/employees';
import { Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface DeleteEmployeeButtonProps {
  userId: string;
  currentUserId: string;
}

export default function DeleteEmployeeButton({ userId, currentUserId }: DeleteEmployeeButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (userId === currentUserId) return null;

  const handleDelete = async () => {
    if (!confirm('Are you certain you want to terminate this operative\'s registration? This action is permanent and will unassign all their active tickets.')) return;

    setIsDeleting(true);
    try {
      const result = await deleteEmployee(userId);
      if (result.success) {
        toast.success('Operative record terminated');
      } else {
        toast.error(result.error || 'Termination failed');
      }
    } catch (error) {
      toast.error('System error during record termination');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-red-500/50 hover:bg-red-500/10 text-zinc-600 hover:text-red-500 transition-all active:scale-90 disabled:opacity-50"
      title="Terminate Operative Registration"
    >
      {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
    </button>
  );
}
