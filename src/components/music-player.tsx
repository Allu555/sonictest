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
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';


function formatTime(seconds: number) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

const MobilePlayer = () => {
    const { currentSong, isPlaying, togglePlayPause, isSongInPlaylist, toggleSongInPlaylist } = useMusic();
    const { toast } = useToast();

    if (!currentSong) return null;

    const isLiked = isSongInPlaylist(currentSong.id, 'liked-songs');

    const handleLikeClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentSong) {
          toggleSongInPlaylist(currentSong, 'liked-songs');
          toast({
            title: isLiked ? 'Removed from Liked' : 'Added to Liked',
            description: `${currentSong.title} has been ${isLiked ? 'removed from' : 'added to'} your Liked Songs.`,
          });
        }
    };
    
    return (
        <div className="border-t border-border bg-card/80 backdrop-blur-sm fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] md:hidden w-full">
            <Link href="/" className="block w-full h-full">
                <div className="p-2">
                    <div className="flex items-center gap-3">
                        <Image
                            src={currentSong.albumArt}
                            alt={currentSong.album}
                            width={40}
                            height={40}
                            className="rounded"
                            data-ai-hint={currentSong.albumArtHint}
                        />
                        <div className="flex-1 overflow-hidden">
                            <p className="truncate font-semibold text-foreground">{currentSong.title}</p>
                            <p className="truncate text-xs text-muted-foreground">{currentSong.artist}</p>
                        </div>
                        <div className="flex items-center gap-1 pr-1">
                            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={handleLikeClick}>
                                <Heart className={cn("h-5 w-5", isLiked && "fill-primary text-primary")} />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={(e) => { e.preventDefault(); e.stopPropagation(); togglePlayPause(); }}>
                                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    )
}

const DesktopPlayer = () => {
    const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious, progress, duration, seek, volume, setVolume, repeatMode, toggleRepeatMode, isShuffled, toggleShuffle, isSongInPlaylist, toggleSongInPlaylist } = useMusic();
    const { toast } = useToast();

    if (!currentSong) return null;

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
         <div className="bg-card/80 backdrop-blur-sm border border-border rounded-lg p-2 flex items-center justify-between gap-4 w-full h-[5.5rem]">
            {/* Left Section: Song Info */}
            <div className="flex items-center gap-3 w-[20%]">
                <Image
                    src={currentSong.albumArt}
                    alt={currentSong.album}
                    width={64}
                    height={64}
                    className="rounded-md"
                    data-ai-hint={currentSong.albumArtHint}
                />
                 <div className="flex flex-col overflow-hidden">
                    <p className="truncate font-semibold text-foreground">{currentSong.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{currentSong.artist}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLikeClick} className="text-muted-foreground ml-2">
                    <Heart className={cn("h-5 w-5", isLiked && 'fill-primary text-primary')} />
                </Button>
            </div>
            
            {/* Center Section: Player Controls & Progress */}
            <div className="flex flex-col items-center gap-1 flex-1 max-w-xl">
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
                <div className="flex items-center gap-2 w-full">
                    <span className="text-xs text-muted-foreground w-10 text-right">{formatTime(progress)}</span>
                    <Slider value={[progress]} max={duration || 1} step={1} className="w-full" onValueChange={(value) => seek(value[0])} />
                    <span className="text-xs text-muted-foreground w-10">{formatTime(duration)}</span>
                </div>
            </div>

            {/* Right Section: Volume & Other controls */}
            <div className="flex items-center gap-2 justify-end w-[20%]">
                <Link href="/?lyrics=true" scroll={false}>
                    <Button variant="ghost" size="icon" className="text-muted-foreground"><Mic2 className="h-5 w-5" /></Button>
                </Link>
                <Link href="/?queue=true" scroll={false}>
                    <Button variant="ghost" size="icon" className="text-muted-foreground"><ListMusic className="h-5 w-5" /></Button>
                </Link>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-muted-foreground"><VolumeIcon className="h-5 w-5" /></Button>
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
            </div>
        </div>
    )
}


export default function MusicPlayer() {
  const { currentSong } = useMusic();
  const isMobile = useIsMobile();
  
  if (!currentSong) {
    return (
      <div className="flex h-24 md:h-[5.5rem] items-center justify-center border-t border-border bg-card/80 backdrop-blur-sm md:rounded-lg md:border">
        <p className="text-muted-foreground">Select a song to play</p>
      </div>
    );
  }
  
  return isMobile ? <MobilePlayer /> : <DesktopPlayer />;
}
