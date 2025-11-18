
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
import { useToast } from '@/hooks/use-toast';

function formatTime(seconds: number) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function NowPlayingPage() {
  const { toast } = useToast();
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
    analyserRef,
  } = useMusic();
  
  if (!currentSong) {
    return (
      <div className="flex h-full flex-grow items-center justify-center text-center p-4">
        <div>
          <h2 className="text-2xl font-bold">Welcome to SonicFlow</h2>
          <p className="text-muted-foreground">Search for a song or playlist to start listening.</p>
          <Link href="/search">
            <Button className="mt-4">Go to Search</Button>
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
       toast({
        title: isLiked ? 'Removed from Liked' : 'Added to Liked',
        description: `${currentSong.title} has been ${isLiked ? 'removed from' : 'added to'} your Liked Songs.`,
      });
    }
  };

  return (
    <div className="container mx-auto p-4 flex flex-col items-center justify-center gap-8 h-full">
      <div className="flex-shrink-0 relative mt-8">
          <Image
            src={currentSong.albumArt}
            alt={currentSong.album}
            width={300}
            height={300}
            className="rounded-lg shadow-2xl shadow-primary/10 w-64 h-64 sm:w-80 sm:h-80"
            data-ai-hint={currentSong.albumArtHint}
            priority
          />
      </div>

      <div className="w-full max-w-sm flex flex-col space-y-6">
        <div className="w-full text-center">
          <h1 className="text-2xl font-bold tracking-tight">{currentSong.title}</h1>
          <p className="text-lg text-muted-foreground">{currentSong.artist}</p>
        </div>
        
        <AudioVisualizer isPlaying={isPlaying} analyserRef={analyserRef} />

        <div className="w-full space-y-2">
          <Slider value={[progress]} max={duration || 1} step={1} onValueChange={(value) => seek(value[0])} />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{formatTime(progress)}</span>
            <span className="text-xs text-muted-foreground">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleShuffle} className={cn("text-muted-foreground", isShuffled && "text-primary")}>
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
            <Button variant="ghost" size="icon" onClick={toggleRepeatMode} className={cn("text-muted-foreground", repeatMode !== 'off' && "text-primary")}>
                {repeatMode === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
            </Button>
        </div>

        <div className="flex items-center justify-between text-muted-foreground pt-2">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon"><VolumeIcon className="h-5 w-5" /></Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-2 h-32">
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
  );
}
