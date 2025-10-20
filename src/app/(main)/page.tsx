
"use client";

import Image from 'next/image';
import { useMusic } from '@/hooks/use-music';
import AudioVisualizer from '@/components/audio-visualizer';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SkipBack, SkipForward, Play, Pause, Repeat, Shuffle, Mic2, ListMusic, Volume2, Heart, Repeat1, Volume, Volume1 } from 'lucide-react';
import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function formatTime(seconds: number) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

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
    isSongInPlaylist,
    toggleSongInPlaylist,
    setShowLyrics,
    setShowQueue,
  } = useMusic();
  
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
    <div className="container mx-auto p-4 flex flex-col md:flex-row items-center justify-center gap-12 h-full">
      <div className="flex-shrink-0 relative mt-8 md:mt-0">
          <Image
            src={currentSong.albumArt}
            alt={currentSong.album}
            width={400}
            height={400}
            className="rounded-lg shadow-2xl shadow-primary/10 w-64 h-64 md:w-[400px] md:h-[400px]"
            data-ai-hint={currentSong.albumArtHint}
            priority
          />
      </div>

      <div className="w-full max-w-md flex flex-col space-y-6">
        <div className="w-full text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{currentSong.title}</h1>
          <p className="text-lg md:text-xl text-muted-foreground">{currentSong.artist}</p>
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
                <PopoverContent className="w-auto p-2 h-32" align="start">
                      <Slider 
                        defaultValue={[volume]} 
                        max={1} 
                        step={0.1} 
                        orientation="vertical"
                        onValueChange={(value) => setVolume(value[0])}
                      />
                  </PopoverContent>
            </Popover>
              <Button variant="ghost" size="icon" onClick={handleLikeClick} className={cn("text-muted-foreground", isLiked && "text-primary")}>
                <Heart className={cn("h-5 w-5", isLiked && "fill-primary")} />
              </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowLyrics(true)}><Mic2 className="h-5 w-5" /></Button>
            <Button variant="ghost" size="icon" onClick={() => setShowQueue(true)}><ListMusic className="h-5 w-5" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
