"use client";

import Image from 'next/image';
import { artists, albums } from '@/lib/data';
import type { Song, Artist, Album } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMusic } from '@/hooks/use-music';
import { DeviceMusicUploader } from '@/components/device-music-uploader';

export default function LibraryPage() {
    const { songs, playSong } = useMusic();

    return (
        <div className="container mx-auto max-w-md p-4">
            <h1 className="text-3xl font-bold tracking-tight mb-4">Library</h1>
            <Tabs defaultValue="songs" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="songs">Songs</TabsTrigger>
                    <TabsTrigger value="artists">Artists</TabsTrigger>
                    <TabsTrigger value="albums">Albums</TabsTrigger>
                </TabsList>
                <TabsContent value="songs">
                    <ScrollArea className="h-[calc(100vh-15rem)]">
                        <div className="space-y-1 pr-4">
                            <DeviceMusicUploader />
                            {songs.map((song) => (
                                <SongItem key={song.id} song={song} onPlay={playSong} />
                            ))}
                        </div>
                    </ScrollArea>
                </TabsContent>
                <TabsContent value="artists">
                    <ScrollArea className="h-[calc(100vh-15rem)]">
                         <div className="grid grid-cols-2 gap-4 pr-4">
                            {artists.map((artist) => (
                                <ArtistItem key={artist.id} artist={artist} />
                            ))}
                        </div>
                    </ScrollArea>
                </TabsContent>
                <TabsContent value="albums">
                    <ScrollArea className="h-[calc(100vh-15rem)]">
                        <div className="grid grid-cols-2 gap-4 pr-4">
                            {albums.map((album) => (
                                <AlbumItem key={album.id} album={album} />
                            ))}
                        </div>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function SongItem({ song, onPlay }: { song: Song, onPlay: (song: Song) => void }) {
    return (
        <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer" onClick={() => onPlay(song)}>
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

function ArtistItem({ artist }: { artist: Artist }) {
    return (
        <div className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer text-center">
            <Image src={artist.artistImage} alt={artist.name} width={120} height={120} className="rounded-full" data-ai-hint={artist.artistImageHint} />
            <p className="font-medium truncate w-full">{artist.name}</p>
        </div>
    );
}

function AlbumItem({ album }: { album: Album }) {
    return (
        <div className="flex flex-col gap-2 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer">
            <Image src={album.albumArt} alt={album.title} width={150} height={150} className="rounded-md w-full object-cover" data-ai-hint={album.albumArtHint} />
            <div className="overflow-hidden">
                <p className="font-medium truncate">{album.title}</p>
                <p className="text-sm text-muted-foreground truncate">{album.artist}</p>
            </div>
        </div>
    );
}
