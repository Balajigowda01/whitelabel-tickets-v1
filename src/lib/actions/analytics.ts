'use server';

import { prisma } from "@/lib/prisma";

export async function getAnalyticsData() {
  try {
    const [totalTickets, resolvedTickets, agents] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: 'RESOLVED' } }),
      prisma.user.findMany({
        where: { role: 'AGENT' },
        include: { 
          assignedTickets: {
            select: {
              id: true,
              status: true
            }
          } 
        }
      })
    ]);

    // We calculate the average resolution time only for tickets with a resolvedAt timestamp
    const resolvedTicketsData = await prisma.ticket.findMany({
      where: { 
        status: 'RESOLVED',
        NOT: { resolvedAt: null } 
      },
      select: { createdAt: true, resolvedAt: true }
    });

    const avgTimeMs = resolvedTicketsData.length > 0
      ? resolvedTicketsData.reduce((acc, t) => {
          if (!t.resolvedAt) return acc;
          return acc + (t.resolvedAt.getTime() - t.createdAt.getTime());
        }, 0) / resolvedTicketsData.length
      : 0;

    // Convert to hours and format
    const avgTimeHours = (avgTimeMs / (1000 * 60 * 60)).toFixed(1);

    // Calculate Global CSAT
    const ratedTickets = await prisma.ticket.findMany({
      where: { 
        status: 'RESOLVED',
        NOT: { rating: null } 
      },
      select: { rating: true }
    });

    const avgRating = ratedTickets.length > 0
      ? ratedTickets.reduce((acc, t) => acc + (t.rating || 0), 0) / ratedTickets.length
      : 0;

    // --- Phase 10: Executive Insights ---
    
    // Status Distribution
    const statusCounts = await prisma.ticket.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    
    const statusDistribution = [
      { name: 'Open', value: statusCounts.find(s => s.status === 'OPEN')?._count._all || 0 },
      { name: 'In Progress', value: statusCounts.find(s => s.status === 'IN_PROGRESS')?._count._all || 0 },
      { name: 'Resolved', value: statusCounts.find(s => s.status === 'RESOLVED')?._count._all || 0 },
      { name: 'Closed', value: statusCounts.find(s => s.status === 'CLOSED')?._count._all || 0 }
    ];

    // Volume Trend (Last 7 Days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // Start from 6 days ago to current day
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentTickets = await prisma.ticket.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true }
    });

    const volumeTrendMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      volumeTrendMap.set(dayKey, 0);
    }

    recentTickets.forEach(t => {
      const dayKey = t.createdAt.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      if (volumeTrendMap.has(dayKey)) {
        volumeTrendMap.set(dayKey, volumeTrendMap.get(dayKey) + 1);
      }
    });

    const volumeTrend = Array.from(volumeTrendMap, ([date, count]) => ({ date, count }));

    return {
      stats: {
        total: totalTickets,
        resolved: resolvedTickets,
        avgTimeHours: parseFloat(avgTimeHours),
        csat: parseFloat(avgRating.toFixed(1))
      },
      agentPerformance: agents.map(agent => {
        const agentRatedTickets = agent.assignedTickets.filter(t => t.status === 'RESOLVED' && (t as any).rating !== undefined && (t as any).rating !== null);
        const agentAvgRating = agentRatedTickets.length > 0
          ? agentRatedTickets.reduce((acc, t: any) => acc + (t.rating || 0), 0) / agentRatedTickets.length
          : 0;

        return {
          id: agent.id,
          name: agent.name || agent.email || "Unknown Agent",
          total: agent.assignedTickets.length,
          resolved: agent.assignedTickets.filter(t => t.status === 'RESOLVED').length,
          avgRating: parseFloat(agentAvgRating.toFixed(1))
        };
      }),
      volumeTrend,
      statusDistribution,
      error: null
    };
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return {
      stats: { total: 0, resolved: 0, avgTimeHours: 0, csat: 0 },
      agentPerformance: [],
      volumeTrend: [],
      statusDistribution: [],
      error: "Failed to load analytics data"
    };
  }
}