
"use client";

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const NUM_BARS = 40;

interface AudioVisualizerProps {
  isPlaying: boolean;
  analyserRef: React.RefObject<AnalyserNode | undefined>;
}

export default function AudioVisualizer({ isPlaying, analyserRef }: AudioVisualizerProps) {
  const [barHeights, setBarHeights] = useState<number[]>(new Array(NUM_BARS).fill(4));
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
        // Scale the height: map 0-255 to 4-48
        const height = Math.max(4, (avg / 255) * 48); 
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
      setBarHeights(new Array(NUM_BARS).fill(4));
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, analyserRef]);


  return (
    <div className="flex h-12 w-full items-end justify-center gap-1">
      {barHeights.map((height, i) => (
        <div key={i} className={cn(
          'w-1 rounded-full bg-primary/50 transition-all duration-75 ease-in-out'
        )}
        style={{
          height: `${height}px`,
        }}
        />
      ))}
    </div>
  );
}
