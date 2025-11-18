"use client";

import Link from 'next/link';
import Image from 'next/image';
import type { Playlist } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Sparkles, ListMusic, Download, Bot } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';
import { useMusic } from '@/hooks/use-music';
import CreatePlaylistDialog from '@/components/create-playlist-dialog';

export default function PlaylistsPage() {
    const { playlists } = useMusic();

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
                    <Link href="/playlists/import" aria-label="Import Playlist">
                        <Button variant="outline" size="icon">
                            <Download className="h-5 w-5" />
                        </Button>
                    </Link>
                     <Link href="/playlists/spotify" aria-label="Spotify Playlist">
                        <Button variant="outline" size="icon">
                           <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current"><title>Spotify</title><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.922 17.51c-.136.223-.423.29-.646.155-1.85-1.13-4.183-1.38-6.938-.757-.268.06-.52-.103-.58-.37s.103-.52.37-.58c2.968-.68 5.538-.403 7.563.825.223.136.29.423.155.646zm.94-2.218c-.173.283-.54.363-.822.19-2.08-1.28-5.225-1.65-8.68-.902-.346.074-.682-.12-.756-.465s.12-.682.465-.756c3.74-.793 7.17-.39 9.535 1.04.28.17.363.542.19.822zm.12-2.433C15.22 10.51 9.4 10.23 5.49 11.453c-.39.122-.795-.088-.916-.478-.12-.39.09-.795.48-.916C9.92 8.87 16.273 9.17 20.08 11.43c.37.22.495.695.275 1.065-.22.37-.695.495-1.065.275z"/></svg>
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
                {playlists.map((playlist) => (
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
                 {playlists.length === 0 && (
                    <div className="text-center text-muted-foreground pt-10">
                        <p>No playlists yet.</p>
                        <p>Create one or generate one with AI!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
