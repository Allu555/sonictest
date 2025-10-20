"use client";

import Image from 'next/image';
import { useMusic } from '@/hooks/use-music';
import AudioVisualizer from '@/components/audio-visualizer';
import { Button } from '@/components/ui/button';
import { SkipBack, SkipForward, Play, Pause, Repeat, Shuffle, Mic2, ListMusic, Volume2, Heart } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import React,
{ useState } from 'react';
import Link from 'next/link';

function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function NowPlayingPage() {
  const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious, progress, duration, seek } = useMusic();
  const [likes, setLikes] = useState(0);

  const handleLike = () => {
    setLikes(prevLikes => prevLikes + 1);
  };
  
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
            <Button variant="ghost" size="icon" className="text-muted-foreground">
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
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <Repeat className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex items-center justify-between text-muted-foreground pt-4">
             <Button variant="ghost" size="icon"><Volume2 className="h-5 w-5" /></Button>
              <button onClick={handleLike} className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                <Heart className={`h-5 w-5 ${likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                {likes > 0 && <span className="text-sm font-bold">{likes}</span>}
              </button>
             <Button variant="ghost" size="icon"><Mic2 className="h-5 w-5" /></Button>
             <Button variant="ghost" size="icon"><ListMusic className="h-5 w-5" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
