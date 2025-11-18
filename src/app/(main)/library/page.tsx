
"use client";

import Image from 'next/image';
import { artists, albums } from '@/lib/data';
import type { Song, Artist, Album } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMusic } from '@/contexts/music-provider';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LibraryPage() {
    const { currentQueue, playSong, removeFromQueue } = useMusic();
    const { toast } = useToast();

    const handleRemoveFromQueue = (e: React.MouseEvent, songId: string, songTitle: string) => {
      e.stopPropagation();
      removeFromQueue(songId);
      toast({
        title: "Song Removed",
        description: `${songTitle} has been removed from the queue.`,
      });
    };

    return (
        <div className="container mx-auto max-w-md p-4">
            <h1 className="text-3xl font-bold tracking-tight mb-4">Current Queue</h1>
            
             <ScrollArea className="h-[calc(100vh-10rem)]">
                <div className="space-y-1 pr-4">
                    {currentQueue.length === 0 && (
                        <div className="text-center text-muted-foreground pt-10">
                            <p>The queue is empty.</p>
                            <p>Search for music to add songs!</p>
                        </div>
                    )}
                    {currentQueue.map((song) => (
                        <SongItem key={song.id} song={song} onPlay={playSong} onRemove={handleRemoveFromQueue} />
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}

function SongItem({ song, onPlay, onRemove }: { song: Song, onPlay: (song: Song) => void, onRemove: (e: React.MouseEvent, songId: string, songTitle: string) => void }) {
    return (
        <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer group" onClick={() => onPlay(song)}>
            <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
            <div className="flex-1 overflow-hidden">
                <p className="font-medium truncate">{song.title}</p>
                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
            </div>
             <p className="text-sm text-muted-foreground">
                {Math.floor(song.duration / 60)}:{String(Math.floor(song.duration % 60)).padStart(2, '0')}
            </p>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => onRemove(e, song.id, song.title)}>
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Remove from queue</span>
            </Button>
        </div>
    );
}
