"use client";

import Image from 'next/image';
import { Play, Pause, SkipBack, SkipForward, Heart, ListMusic, Mic2, Volume2, Volume1, Volume, Repeat, Repeat1, Shuffle } from 'lucide-react';
import { useMusic } from '@/hooks/use-music';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import React from 'react';
import Link from 'next/link';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

function formatTime(seconds: number) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const MobilePlayer = () => {
    const { currentSong, isPlaying, togglePlayPause, playNext, progress, duration } = useMusic();

    if (!currentSong) return null;
    
    return (
        <div className="border-t border-border bg-card/80 backdrop-blur-sm fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-20 w-full">
            <Link href="/">
                <div className="p-2">
                    <div className="flex items-center gap-4">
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
                            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); /* Like Action */ }}>
                                <Heart className="h-6 w-6" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); togglePlayPause(); }}>
                                {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                            </Button>
                        </div>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                        <div className="relative h-1 w-full flex-grow bg-muted-foreground/30 rounded-full">
                            <div 
                                className="absolute h-full bg-foreground rounded-full" 
                                style={{ width: `${(progress / duration) * 100}%`}}
                            />
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    )
}

const DesktopPlayer = () => {
    const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious, progress, duration, seek, volume, setVolume, repeatMode, toggleRepeatMode, isShuffled, toggleShuffle } = useMusic();

    if (!currentSong) return null;

    const VolumeIcon = volume === 0 ? Volume : volume < 0.5 ? Volume1 : Volume2;
    
    return (
         <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-3 flex items-center gap-4">
            <Image
                src={currentSong.albumArt}
                alt={currentSong.album}
                width={56}
                height={56}
                className="rounded-md"
                data-ai-hint={currentSong.albumArtHint}
            />
             <div className="flex flex-col w-40">
                <p className="truncate font-semibold text-foreground">{currentSong.title}</p>
                <p className="truncate text-sm text-muted-foreground">{currentSong.artist}</p>
            </div>
            
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={toggleShuffle} className={cn("text-muted-foreground", isShuffled && "text-primary")}>
                    <Shuffle className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={playPrevious} className="text-muted-foreground">
                    <SkipBack className="h-5 w-5" />
                </Button>
                <Button variant="default" size="icon" onClick={togglePlayPause} className="h-10 w-10 rounded-full">
                    {isPlaying ? <Pause className="h-5 w-5 fill-background" /> : <Play className="h-5 w-5 fill-background ml-0.5" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={playNext} className="text-muted-foreground">
                    <SkipForward className="h-5 w-5" />
                </Button>
                 <Button variant="ghost" size="icon" onClick={toggleRepeatMode} className={cn("text-muted-foreground", repeatMode !== 'off' && "text-primary")}>
                    {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
                </Button>
            </div>

            <div className="flex items-center gap-2 flex-1">
                <span className="text-xs text-muted-foreground w-10">{formatTime(progress)}</span>
                <Slider value={[progress]} max={duration || 1} step={1} className="w-full" onValueChange={(value) => seek(value[0])} />
                <span className="text-xs text-muted-foreground w-10 text-right">{formatTime(duration)}</span>
            </div>

            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="text-muted-foreground"><Mic2 className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground"><ListMusic className="h-5 w-5" /></Button>
                <div className="flex items-center gap-2 w-32">
                    <Button variant="ghost" size="icon" className="text-muted-foreground"><VolumeIcon className="h-5 w-5" /></Button>
                    <Slider defaultValue={[volume]} max={1} step={0.1} onValueChange={(value) => setVolume(value[0])}/>
                </div>
                 <Button variant="ghost" size="icon" className="text-muted-foreground"><Heart className="h-5 w-5" /></Button>
            </div>

        </div>
    )
}


export default function MusicPlayer() {
  const { currentSong } = useMusic();
  const isMobile = useIsMobile();
  
  if (!currentSong) {
    return (
      <div className="flex h-24 md:h-20 items-center justify-center border-t border-border bg-card/80 backdrop-blur-sm md:rounded-lg md:border">
        <p className="text-muted-foreground">Select a song to play</p>
      </div>
    );
  }
  
  return isMobile ? <MobilePlayer /> : <DesktopPlayer />;
}
