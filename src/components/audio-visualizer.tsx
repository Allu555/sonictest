"use client";

import { cn } from '@/lib/utils';

const bars = Array.from({ length: 40 }, () => Math.floor(Math.random() * 32) + 4);

export default function AudioVisualizer({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="flex h-12 w-full items-end justify-center gap-1">
      {bars.map((height, i) => (
        <div key={i} className={cn(
          'w-1 rounded-full bg-primary/50 transition-all duration-300 ease-in-out',
          isPlaying && 'animate-bar-wave'
        )}
        style={{
          height: isPlaying ? `${height}px` : '4px',
          animationDelay: `${i * 0.03}s`,
        }}
        />
      ))}
    </div>
  );
}
