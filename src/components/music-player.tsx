"use client";

import Image from 'next/image';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import { useMusic } from '@/hooks/use-music';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import React from 'react';
import Link from 'next/link';

function formatTime(seconds: number) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function MusicPlayer() {
  const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious, progress, duration, seek } = useMusic();

  if (!currentSong) {
    return (
      <div className="flex h-24 md:h-20 items-center justify-center border-t border-border bg-card/80 backdrop-blur-sm md:rounded-lg md:border">
        <p className="text-muted-foreground">No song playing</p>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-card/80 backdrop-blur-sm md:rounded-lg md:border">
      <div className="mx-auto flex max-w-full flex-col px-4 pt-2">
        <Link href="/" className="flex items-center gap-4">
          <Image
            src={currentSong.albumArt}
            alt={currentSong.album}
            width={48}
            height={48}
            className="rounded-md"
            data-ai-hint={currentSong.albumArtHint}
          />
          <div className="flex-1 overflow-hidden">
            <p className="truncate font-semibold text-foreground">{currentSong.title}</p>
            <p className="truncate text-sm text-muted-foreground">{currentSong.artist}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); playPrevious(); }}>
              <SkipBack className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); togglePlayPause(); }} className="h-10 w-10 bg-primary/20 text-primary hover:bg-primary/30 rounded-full">
              {isPlaying ? <Pause className="h-6 w-6 fill-primary" /> : <Play className="h-6 w-6 fill-primary ml-1" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); playNext(); }}>
              <SkipForward className="h-5 w-5" />
            </Button>
          </div>
        </Link>
        <div className="flex items-center gap-2 py-1">
            <span className="text-xs text-muted-foreground w-8">{formatTime(progress)}</span>
            <Slider value={[progress]} max={duration || 1} step={1} className="w-full" onValueChange={(value) => seek(value[0])} />
            <span className="text-xs text-muted-foreground w-8 text-right">{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}
