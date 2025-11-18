
"use client";

import Link from 'next/link';
import Image from 'next/image';
import type { Playlist } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Sparkles, ListMusic, Heart } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';
import { useMusic } from '@/hooks/use-music';
import CreatePlaylistDialog from '@/components/create-playlist-dialog';

export default function PlaylistsPage() {
    const { playlists } = useMusic();
    const likedSongsPlaylist = playlists.find(p => p.id === 'liked-songs');

    return (
        <div className="container mx-auto max-w-md p-4">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold tracking-tight">Playlists</h1>
                <div className="flex gap-2">
                    <Link href="/playlists/generate" aria-label="Generate AI Playlist">
                        <Button variant="outline" size="icon" className="border-primary text-primary hover:bg-primary/10 hover:text-primary">
                            <Sparkles className="h-5 w-5" />
                        </Button>
                    </Link>
                    <CreatePlaylistDialog>
                      <Button size="icon" aria-label="Create new playlist">
                          <Plus className="h-5 w-5" />
                      </Button>
                    </CreatePlaylistDialog>
                </div>
            </div>

            <div className="space-y-4">
                {likedSongsPlaylist && (
                     <Link href={`/playlists/${likedSongsPlaylist.id}`} key={likedSongsPlaylist.id}>
                        <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer">
                           <div className={cn(
                                "relative h-24 w-24 shrink-0 flex items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-purple-600 to-blue-400"
                                )}>
                                 <Heart className="h-10 w-10 text-white" />
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="font-medium truncate text-lg">{likedSongsPlaylist.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{likedSongsPlaylist.songs.length} {likedSongsPlaylist.songs.length === 1 ? 'song' : 'songs'}</p>
                            </div>
                        </div>
                    </Link>
                )}

                {playlists.filter(p => p.id !== 'liked-songs').map((playlist) => (
                    <Link href={`/playlists/${playlist.id}`} key={playlist.id}>
                        <div className="flex items-center gap-4 p-2 rounded-lg hover:bg-accent transition-colors cursor-pointer">
                            <div className={cn(
                                "relative h-24 w-24 shrink-0 grid grid-cols-2 grid-rows-2 gap-px overflow-hidden rounded-md",
                                playlist.songs.length === 0 ? "bg-muted" : ""
                                )}>
                                {playlist.songs.length > 0 ? (
                                    playlist.songs.slice(0, 4).map((song) => (
                                        <Image 
                                            key={song.id} 
                                            src={song.albumArt} 
                                            alt={song.album}
                                            width={48} 
                                            height={48}
                                            className="w-full h-full object-cover"
                                            data-ai-hint={song.albumArtHint}
                                        />
                                    ))
                                ) : (
                                    <div className="col-span-2 row-span-2 flex items-center justify-center">
                                        <ListMusic className="text-muted-foreground h-10 w-10" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="font-medium truncate text-lg">{playlist.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}</p>
                            </div>
                        </div>
                    </Link>
                ))}
                 {playlists.length <= 1 && (
                    <div className="text-center text-muted-foreground pt-10">
                        <p>No custom playlists yet.</p>
                        <p>Create one or generate one with AI!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
