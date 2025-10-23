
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
import React, { useEffect, useState, useRef } from 'react';
import { getLyrics } from '@/ai/flows/get-lyrics';
import { Loader2 } from 'lucide-react';
import type { LyricLine } from '@/lib/types';
import { FirebaseClientProvider } from '@/firebase';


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
    const { showLyrics, setShowLyrics, currentSong, progress } = useMusic();
    const [lyrics, setLyrics] = useState<LyricLine[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeLineIndex, setActiveLineIndex] = useState(-1);
    const activeLineRef = useRef<HTMLParagraphElement>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (showLyrics && currentSong) {
            const fetchLyrics = async () => {
                setIsLoading(true);
                setError(null);
                setLyrics(null);
                try {
                    const result = await getLyrics({ title: currentSong.title, artist: currentSong.artist });
                    if (result.lyrics && result.lyrics.length > 0) {
                        setLyrics(result.lyrics);
                    } else {
                        setLyrics([]);
                    }
                } catch (e: any) {
                    console.error("Failed to fetch lyrics:", e);
                    setError("Could not load lyrics. The service may be temporarily unavailable.");
                    setLyrics([]);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchLyrics();
        }
    }, [showLyrics, currentSong]);

    useEffect(() => {
        if (!lyrics || lyrics.length === 0) return;

        let newActiveLineIndex = -1;
        for (let i = lyrics.length - 1; i >= 0; i--) {
            if (progress >= lyrics[i].time) {
                newActiveLineIndex = i;
                break;
            }
        }
        setActiveLineIndex(newActiveLineIndex);

    }, [progress, lyrics]);

    useEffect(() => {
      if (activeLineRef.current && scrollAreaRef.current) {
        const lineTop = activeLineRef.current.offsetTop;
        const lineHeight = activeLineRef.current.offsetHeight;
        const containerHeight = scrollAreaRef.current.clientHeight;

        // Scroll to keep the active line in the vertical center
        scrollAreaRef.current.scrollTop = lineTop - containerHeight / 2 + lineHeight / 2;
      }
    }, [activeLineIndex]);

    return (
        <Sheet open={showLyrics} onOpenChange={setShowLyrics}>
            <SheetContent className="w-full md:max-w-md p-0">
                <SheetHeader className="p-6 pb-2">
                    <SheetTitle>{currentSong?.title || "Lyrics"}</SheetTitle>
                    <SheetDescription>{currentSong?.artist}</SheetDescription>
                </SheetHeader>
                <div ref={scrollAreaRef} className="h-[calc(100%-8rem)] overflow-y-auto relative">
                    <div className="p-6 space-y-4 text-2xl font-semibold whitespace-pre-wrap text-center">
                        {isLoading && (
                            <div className="absolute inset-0 flex justify-center items-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        )}
                        {!isLoading && lyrics && lyrics.length > 0 && lyrics.map((line, index) => (
                            <p 
                                key={index} 
                                ref={index === activeLineIndex ? activeLineRef : null}
                                className={cn(
                                    "transition-all duration-300",
                                    activeLineIndex === index 
                                        ? "text-primary scale-100" 
                                        : "text-muted-foreground/50 scale-95"
                                )}
                            >
                                {line.text}
                            </p>
                        ))}
                         {!isLoading && !error && (!lyrics || lyrics.length === 0) && (
                            <p className="text-center text-muted-foreground text-base pt-10">
                                No synchronized lyrics available for this song.
                            </p>
                        )}
                        {!isLoading && error && (
                            <p className="text-center text-destructive text-base pt-10">
                                {error}
                            </p>
                        )}
                    </div>
                </div>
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
    <FirebaseClientProvider>
        <MusicProvider>
            <AppContent>{children}</AppContent>
        </MusicProvider>
    </FirebaseClientProvider>
  );
}
