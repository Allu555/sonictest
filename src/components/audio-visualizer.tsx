
"use client";

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const NUM_BARS = 60;

interface AudioVisualizerProps {
  isPlaying: boolean;
  analyserRef: React.RefObject<AnalyserNode | undefined>;
}

export default function AudioVisualizer({ isPlaying, analyserRef }: AudioVisualizerProps) {
  const [barHeights, setBarHeights] = useState<number[]>(new Array(NUM_BARS).fill(2));
  const animationFrameId = useRef<number>();

  useEffect(() => {
    const animate = () => {
      if (!analyserRef.current) {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        return;
      }
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);

      const newBarHeights = [];
      const barWidth = Math.floor(bufferLength / NUM_BARS);
      for (let i = 0; i < NUM_BARS; i++) {
        let sum = 0;
        for (let j = 0; j < barWidth; j++) {
          sum += dataArray[i * barWidth + j];
        }
        let avg = sum / barWidth;
        
        // Apply a bass boost effect for the first few bars
        const bassBoost = 1 + Math.max(0, 1 - (i / 10)); // Boost first 10 bars
        avg *= bassBoost;

        // Apply a logarithmic scale to make it look more realistic
        // and map the 0-255 range to a pixel height.
        const height = Math.max(2, Math.pow(avg / 255, 2) * 56); 
        newBarHeights.push(height);
      }
      setBarHeights(newBarHeights);

      animationFrameId.current = requestAnimationFrame(animate);
    };

    if (isPlaying) {
      animate();
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      // Reset bars to a minimal height when not playing
      setBarHeights(new Array(NUM_BARS).fill(2));
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, analyserRef]);


  return (
    <div className="flex h-14 w-full items-end justify-center gap-px">
      {barHeights.map((height, i) => (
        <div
            key={i}
            className={cn(
                'w-1 bg-primary/80 rounded-full animate-bar-wave'
            )}
            style={{
                height: `${height}px`,
                animationDelay: `${i * 15}ms`,
                animationDuration: '1.2s'
            }}
        />
      ))}
    </div>
  );
}

