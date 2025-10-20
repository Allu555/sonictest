"use client";

import Image from 'next/image';
import { useMusic } from '@/hooks/use-music';
import AudioVisualizer from '@/components/audio-visualizer';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SkipBack, SkipForward, Play, Pause, Repeat, Shuffle, Mic2, ListMusic, Volume2, Heart, Repeat1, Volume, Volume1, X } from 'lucide-react';
import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Song } from '@/lib/types';
import { useIsMobile } from '@/hooks/use-mobile';

function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const QueueItem = ({ song, onPlay, isActive }: { song: Song, onPlay: (song: Song) => void, isActive: boolean }) => (
    <div 
      className={cn("flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer", isActive && "bg-accent")} 
      onClick={() => onPlay(song)}
    >
        <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
        <div className="flex-1 overflow-hidden">
            <p className="font-medium truncate">{song.title}</p>
            <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
        </div>
        {isActive && <Play className="h-5 w-5 text-primary" />}
    </div>
);


export default function NowPlayingPage() {
  const { 
    currentSong, 
    isPlaying, 
    togglePlayPause, 
    playNext, 
    playPrevious, 
    progress, 
    duration, 
    seek,
    volume,
    setVolume,
    repeatMode,
    toggleRepeatMode,
    isShuffled,
    toggleShuffle,
    currentQueue,
    playSong,
    toggleSongInPlaylist,
    isSongInPlaylist,
  } = useMusic();

  const isMobile = useIsMobile();
  
  if (!currentSong) {
    return (
      <div className="flex h-full flex-grow items-center justify-center text-center p-4">
        <div>
          <h2 className="text-2xl font-bold">Welcome to SonicFlow</h2>
          <p className="text-muted-foreground">Select a song from your library to start listening.</p>
          <Link href="/library">
            <Button className="mt-4">Go to Library</Button>
          </Link>
        </div>
      </div>
    );
  }

  const VolumeIcon = volume === 0 ? Volume : volume < 0.5 ? Volume1 : Volume2;
  const isLiked = isSongInPlaylist(currentSong.id, 'liked-songs');

  const handleLikeClick = () => {
    if (currentSong) {
      toggleSongInPlaylist(currentSong, 'liked-songs');
    }
  };

  return (
    <div className="container mx-auto max-w-md p-4 flex flex-col h-full">
      <div className="flex-grow flex flex-col items-center justify-center space-y-8">
        <div className="relative">
          <Image
            src={currentSong.albumArt}
            alt={currentSong.album}
            width={300}
            height={300}
            className="rounded-lg shadow-2xl shadow-primary/10"
            data-ai-hint={currentSong.albumArtHint}
            priority
          />
        </div>

        <div className="w-full text-center">
          <h1 className="text-3xl font-bold tracking-tight">{currentSong.title}</h1>
          <p className="text-lg text-muted-foreground">{currentSong.artist}</p>
        </div>
        
        <AudioVisualizer isPlaying={isPlaying} />

        <div className="w-full space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-10">{formatTime(progress)}</span>
            <Slider value={[progress]} max={duration || 1} step={1} onValueChange={(value) => seek(value[0])} />
            <span className="text-xs text-muted-foreground w-10 text-right">{formatTime(duration)}</span>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggleShuffle} className={cn(isShuffled && "text-primary")}>
              <Shuffle className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={playPrevious}>
              <SkipBack className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={togglePlayPause} className="h-20 w-20 bg-primary/20 text-primary hover:bg-primary/30 rounded-full">
              {isPlaying ? <Pause className="h-10 w-10 fill-primary" /> : <Play className="h-10 w-10 fill-primary ml-1" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={playNext}>
              <SkipForward className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleRepeatMode} className={cn(repeatMode !== 'off' && "text-primary")}>
                {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
            </Button>
          </div>

          <div className="flex items-center justify-between text-muted-foreground pt-4">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon"><VolumeIcon className="h-5 w-5" /></Button>
                </PopoverTrigger>
                <PopoverContent className="w-56" align="start">
                    <Slider defaultValue={[volume]} max={1} step={0.1} onValueChange={(value) => setVolume(value[0])}/>
                </PopoverContent>
            </Popover>
              <Button variant="ghost" size="icon" onClick={handleLikeClick} className={cn("text-muted-foreground", isLiked && "text-primary")}>
                <Heart className={cn("h-5 w-5", isLiked && "fill-primary")} />
              </Button>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon"><Mic2 className="h-5 w-5" /></Button>
                </SheetTrigger>
                <SheetContent side={isMobile ? 'bottom' : 'right'} className="md:max-w-sm">
                    <SheetHeader>
                        <SheetTitle>{currentSong.title} - Lyrics</SheetTitle>
                    </SheetHeader>
                    <ScrollArea className="h-full">
                        <div className="p-4 text-center text-muted-foreground whitespace-pre-wrap">
                            Lyrics are not available for this song yet.
                        </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon"><ListMusic className="h-5 w-5" /></Button>
                </SheetTrigger>
                <SheetContent side={isMobile ? 'bottom' : 'right'} className="md:max-w-sm">
                    <SheetHeader>
                        <SheetTitle>Up Next</SheetTitle>
                    </SheetHeader>
                     <ScrollArea className="h-full pr-4">
                        <div className="p-4 space-y-1">
                            {currentQueue.map((song) => (
                                <QueueItem 
                                    key={song.id} 
                                    song={song} 
                                    onPlay={playSong} 
                                    isActive={song.id === currentSong.id} 
                                />
                            ))}
                        </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  );
}
