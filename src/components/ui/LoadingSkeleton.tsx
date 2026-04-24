import React from 'react';

export default function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-zinc-800/50 rounded-2xl ${className}`} />
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 h-[400px] flex flex-col space-y-6">
       <div className="h-6 w-48 bg-zinc-800 rounded-lg animate-pulse" />
       <div className="flex-1 w-full bg-zinc-800/30 rounded-2xl animate-pulse relative overflow-hidden">
          {/* Mock Grid Lines */}
          <div className="absolute inset-0 grid grid-cols-6 gap-4 p-8 opacity-20">
             {[...Array(6)].map((_, i) => (
                <div key={i} className="h-full border-r border-zinc-700 dashed" />
             ))}
          </div>
       </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-6 p-6 bg-zinc-900/50 border border-zinc-800 rounded-[2rem]">
          <div className="w-12 h-12 bg-zinc-800 rounded-2xl animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 bg-zinc-800 rounded animate-pulse" />
            <div className="h-3 w-1/4 bg-zinc-800/50 rounded animate-pulse" />
          </div>
          <div className="w-24 h-8 bg-zinc-800 rounded-full animate-pulse" />
        </div>
      ))}
    </div>
  );
}
