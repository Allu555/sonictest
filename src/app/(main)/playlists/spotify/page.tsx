"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { importSpotifyPlaylistAction } from "@/app/actions/spotify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Download, Loader2, Plus, Music, Play } from "lucide-react";
import type { SpotifyFormState } from "@/app/actions/spotify";
import { useMusic } from "@/hooks/use-music";
import Image from "next/image";
import type { Song } from "@/lib/types";
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from "@/lib/utils";

const initialState: SpotifyFormState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
      Import Playlist
    </Button>
  );
}

export default function SpotifyPlaylistPage() {
  const [state, formAction] = useActionState(importSpotifyPlaylistAction, initialState);
  const { toast } = useToast();
  const { addSong, songs: librarySongs, playSong, currentSong, isPlaying } = useMusic();
  const [addedSongIds, setAddedSongIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setAddedSongIds(new Set(librarySongs.map(s => s.id)));
  }, [librarySongs]);

  useEffect(() => {
    if (!state.message) return;

    if (state.songs && state.songs.length > 0) {
        toast({
            title: "Playlist Imported!",
            description: `Found ${state.songs.length} songs from '${state.theme}'. Some songs may have a 30-second preview.`,
        });
    } else {
       toast({
        title: "Import Failed",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast]);

  const handleAddSong = (song: Song) => {
    addSong(song);
    toast({
        title: "Song Added!",
        description: `${song.title} by ${song.artist} has been added to your library.`,
    });
  }

  const handlePlayPreview = (song: Song) => {
    playSong(song);
  }

  return (
    <div className="container mx-auto max-w-md p-4">
        <Link href="/playlists" className="absolute top-4 left-4 z-10">
            <Button variant="ghost" size="icon">
                <ArrowLeft />
                <span className="sr-only">Back to Playlists</span>
            </Button>
        </Link>
        <div className="pt-16">
            <Card className="shadow-2xl shadow-primary/5">
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                     <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-primary"><title>Spotify</title><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.922 17.51c-.136.223-.423.29-.646.155-1.85-1.13-4.183-1.38-6.938-.757-.268.06-.52-.103-.58-.37s.103-.52.37-.58c2.968-.68 5.538-.403 7.563.825.223.136.29.423.155.646zm.94-2.218c-.173.283-.54.363-.822.19-2.08-1.28-5.225-1.65-8.68-.902-.346.074-.682-.12-.756-.465s.12-.682.465-.756c3.74-.793 7.17-.39 9.535 1.04.28.17.363.542.19.822zm.12-2.433C15.22 10.51 9.4 10.23 5.49 11.453c-.39.122-.795-.088-.916-.478-.12-.39.09-.795.48-.916C9.92 8.87 16.273 9.17 20.08 11.43c.37.22.495.695.275 1.065-.22.37-.695.495-1.065.275z"/></svg>
                    Import from Spotify
                </CardTitle>
                <CardDescription>
                    Paste a link to a public Spotify playlist to import its tracks.
                </CardDescription>
                </CardHeader>
                <form action={formAction}>
                <CardContent>
                    <Input name="theme" placeholder="https://open.spotify.com/playlist/..." required />
                </CardContent>
                <CardFooter>
                    <SubmitButton />
                </CardFooter>
                </form>
            </Card>

            {state.songs && state.songs.length > 0 && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Tracks from '{state.theme}'</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {state.songs.map((song) => (
                                <div key={song.id} className="flex items-center gap-3 border-b border-border/50 pb-2 last:border-0">
                                    <div className="relative">
                                      <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
                                      {song.url && (
                                        <button onClick={() => handlePlayPreview(song)} className="absolute inset-0 flex items-center justify-center bg-black/50 rounded text-white opacity-0 hover:opacity-100 transition-opacity">
                                          <Play className={cn("h-5 w-5", currentSong?.id === song.id && isPlaying ? "text-primary" : "")} />
                                        </button>
                                      )}
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="font-medium truncate">{song.title}</p>
                                        <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => handleAddSong(song)} disabled={addedSongIds.has(song.id)}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        {addedSongIds.has(song.id) ? 'Added' : 'Add'}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    </div>
  );
}
