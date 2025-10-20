"use client";

import Image from 'next/image';
import { useParams } from 'next/navigation';
import type { Song, Playlist } from '@/lib/types';
import { useMusic } from '@/hooks/use-music';
import { Button } from '@/components/ui/button';
import { Play, ListMusic } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PlaylistDetailPage() {
    const params = useParams();
    const { playlists, playSong, playPlaylist } = useMusic();
    const playlist = playlists.find(p => p.id === params.id);

    if (!playlist) {
        return <div className="text-center p-8">Playlist not found.</div>;
    }

    const handlePlayAll = () => {
        if (playlist && playlist.songs.length > 0) {
            playPlaylist(playlist);
        }
    }

    return (
        <div className="container mx-auto max-w-md">
             <Link href="/playlists" className="absolute top-4 left-4 z-10">
                <Button variant="ghost" size="icon">
                    <ArrowLeft />
                </Button>
            </Link>
            <div className="flex flex-col items-center pt-8 pb-4 space-y-4 text-center">
                <div className={cn(
                    "relative h-40 w-40 shrink-0 grid grid-cols-2 grid-rows-2 gap-px overflow-hidden rounded-xl shadow-lg",
                    playlist.songs.length === 0 ? "bg-muted" : ""
                    )}>
                    {playlist.songs.length > 0 ? (
                        playlist.songs.slice(0, 4).map((song) => (
                            <Image 
                                key={song.id} 
                                src={song.albumArt} 
                                alt={song.album}
                                width={80} 
                                height={80}
                                className="w-full h-full object-cover"
                                data-ai-hint={song.albumArtHint}
                            />
                        ))
                    ) : (
                        <div className="col-span-2 row-span-2 flex items-center justify-center">
                            <ListMusic className="text-muted-foreground h-16 w-16" />
                        </div>
                    )}
                </div>
                <h1 className="text-3xl font-bold tracking-tight">{playlist.name}</h1>
                <p className="text-muted-foreground px-4">{playlist.description}</p>
                <Button size="lg" className="rounded-full" onClick={handlePlayAll} disabled={playlist.songs.length === 0}>
                    <Play className="mr-2 h-5 w-5 fill-primary-foreground" /> Play All
                </Button>
            </div>
            <div className="space-y-1 pb-4">
                {playlist.songs.map((song) => (
                    <SongItem key={song.id} song={song} onPlay={playSong} />
                ))}
                {playlist.songs.length === 0 && <p className="text-center text-muted-foreground p-8">This playlist is empty.</p>}
            </div>
        </div>
    );
}

function SongItem({ song, onPlay }: { song: Song, onPlay: (song: Song) => void }) {
    return (
        <div className="flex items-center gap-4 p-2 mx-2 rounded-lg hover:bg-accent transition-colors cursor-pointer" onClick={() => onPlay(song)}>
            <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
            <div className="flex-1 overflow-hidden">
                <p className="font-medium truncate">{song.title}</p>
                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
            </div>
            <p className="text-sm text-muted-foreground">
                {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
            </p>
        </div>
    );
}
