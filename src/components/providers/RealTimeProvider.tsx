'use client';

import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { toast } from 'sonner';
import { Bell, RefreshCcw, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RealTimeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2';

    if (!pusherKey) {
      console.warn("NEXT_PUBLIC_PUSHER_KEY is missing. Real-time alerts disabled.");
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: cluster,
    });

    const channel = pusher.subscribe('admin-alerts');

    // Handle New Ticket
    channel.bind('new-ticket', (data: any) => {
      console.log("🔔 Real-time Event: new-ticket", data);
      toast.success(`New Ticket: ${data.title}`, {
        description: `Priority Alert from ${data.clientName}`,
        icon: <Bell className="text-primary w-5 h-5" />,
        action: {
          label: 'View Ticket',
          onClick: () => router.push(`/admin/tickets/${data.id}`)
        },
        duration: 10000,
      });
      router.refresh(); // Refresh data for the active view
    });

    // Handle Ticket Resolved
    channel.bind('ticket-resolved', (data: any) => {
      console.log("✅ Real-time Event: ticket-resolved", data);
      toast(`Ticket Resolved`, {
        description: `Case #${data.id.slice(-4)} closed by ${data.agentName}`,
        icon: <RefreshCcw className="text-emerald-500 w-5 h-5" />,
        duration: 6000,
      });
      router.refresh();
    });

    return () => {
      pusher.unsubscribe('admin-alerts');
      pusher.disconnect();
    };
  }, [router]);

  return <>{children}</>;
}
