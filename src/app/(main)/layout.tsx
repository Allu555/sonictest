
"use client";

import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import BottomNav from '@/components/bottom-nav';
import MusicPlayer from '@/components/music-player';
import { MusicProvider, useMusic } from '@/contexts/music-provider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Play } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { getLyrics } from '@/ai/flows/get-lyrics';
import { Loader2 } from 'lucide-react';


const QueueSheet = () => {
    const { showQueue, setShowQueue, currentQueue, playSong, currentSong, isPlaying } = useMusic();
    return (
        <Sheet open={showQueue} onOpenChange={setShowQueue}>
            <SheetContent className="w-full md:max-w-md">
                <SheetHeader>
                    <SheetTitle>Up Next</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100%-4rem)]">
                    <div className="flex flex-col gap-2 p-4">
                        {currentQueue.map((song) => (
                             <div 
                                key={song.id}
                                className={cn("flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer", currentSong?.id === song.id && "bg-accent")} 
                                onClick={() => playSong(song)}
                            >
                                <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
                                <div className="flex-1 overflow-hidden">
                                    <p className="font-medium truncate">{song.title}</p>
                                    <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                                </div>
                                {currentSong?.id === song.id && isPlaying && <Play className="h-5 w-5 text-primary" />}
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}

const LyricsSheet = () => {
    const { showLyrics, setShowLyrics, currentSong } = useMusic();
    const [lyrics, setLyrics] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (showLyrics && currentSong) {
            const fetchLyrics = async () => {
                setIsLoading(true);
                setLyrics(null);
                try {
                    const result = await getLyrics({ title: currentSong.title, artist: currentSong.artist });
                    setLyrics(result.lyrics || null);
                } catch (error) {
                    console.error("Failed to fetch lyrics:", error);
                    setLyrics(null);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchLyrics();
        }
    }, [showLyrics, currentSong]);

    return (
        <Sheet open={showLyrics} onOpenChange={setShowLyrics}>
            <SheetContent className="w-full md:max-w-md">
                <SheetHeader>
                    <SheetTitle>{currentSong?.title || "Lyrics"}</SheetTitle>
                    <SheetDescription>{currentSong?.artist}</SheetDescription>
                </SheetHeader>
                <ScrollArea className="h-[calc(100%-4rem)]">
                    <div className="p-4 space-y-4 text-lg whitespace-pre-wrap">
                        {isLoading && (
                            <div className="flex justify-center items-center pt-10">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        )}
                        {!isLoading && lyrics && <p>{lyrics}</p>}
                        {!isLoading && !lyrics && (
                            <p className="text-center text-muted-foreground pt-10">
                                No lyrics available for this song.
                            </p>
                        )}
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}

const AppContent = ({ children }: { children: React.ReactNode }) => {
    const { currentSong } = useMusic();
    const isPlaying = !!currentSong;

    return (
        <SidebarProvider>
            <Sidebar>
                <BottomNav />
            </Sidebar>
            <div className="md:ml-[3rem] flex flex-col flex-1">
                <main className={`flex-1 ${isPlaying ? 'pb-36 md:pb-24' : 'pb-16 md:pb-0'}`}>
                    <SidebarInset>
                        <div className="md:hidden">
                            <SidebarTrigger />
                        </div>
                        {children}
                    </SidebarInset>
                </main>
                <div className="fixed bottom-0 left-0 right-0 z-40 md:left-[3rem] md:bottom-2 md:right-2">
                    <MusicPlayer />
                </div>
            </div>
            <QueueSheet />
            <LyricsSheet />
        </SidebarProvider>
    );
};

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MusicProvider>
      <AppContent>{children}</AppContent>
    </MusicProvider>
  );
}
