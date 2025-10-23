
"use client";

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const NUM_BARS = 40;

interface AudioVisualizerProps {
  isPlaying: boolean;
  audioRef: React.RefObject<HTMLAudioElement>;
}

export default function AudioVisualizer({ isPlaying, audioRef }: AudioVisualizerProps) {
  const [barHeights, setBarHeights] = useState<number[]>(new Array(NUM_BARS).fill(4));
  const animationFrameId = useRef<number>();
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const sourceRef = useRef<MediaElementAudioSourceNode>();
  const isInitialized = useRef(false);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    const setupAudioContext = () => {
      if (isInitialized.current) return;

      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioEl);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);

      isInitialized.current = true;
    };
    
    const animate = () => {
      if (!analyserRef.current) return;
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
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      setupAudioContext();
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
  }, [isPlaying, audioRef]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sourceRef.current?.disconnect();
      analyserRef.current?.disconnect();
      // Do not close the audio context, as it's shared
    }
  }, []);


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
