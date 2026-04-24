'use client';

import { useState } from 'react';
import { toggleAvailability } from '@/lib/actions/employees';
import { toast } from 'sonner';
import { Power, PowerOff } from 'lucide-react';

interface AvailabilityToggleProps {
  userId: string;
  initialStatus: boolean;
}

export default function AvailabilityToggle({ userId, initialStatus }: AvailabilityToggleProps) {
  const [isAvailable, setIsAvailable] = useState(initialStatus);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      const newStatus = !isAvailable;
      const res = await toggleAvailability(userId, newStatus);
      if (res.success) {
        setIsAvailable(newStatus);
        toast.success(newStatus ? 'Agent set to AVAILABLE' : 'Agent set to UNAVAILABLE');
      } else {
        toast.error(res.error || 'Failed to update status');
      }
    } catch (err) {
      toast.error('Network error during status update');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
        isAvailable 
        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20' 
        : 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20'
      } ${isLoading ? 'opacity-50 cursor-wait' : ''}`}
    >
      {isAvailable ? <Power size={12} /> : <PowerOff size={12} />}
      {isAvailable ? 'Available' : 'Offline'}
    </button>
  );
}
