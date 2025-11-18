
"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { searchMusicByArtist } from "@/app/actions/music";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Play } from "lucide-react";
import type { SearchFormState } from "@/app/actions/music";
import { useMusic } from "@/hooks/use-music";
import Image from "next/image";
import type { Song } from "@/lib/types";

const initialState: SearchFormState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
      Search
    </Button>
  );
}

export default function MusicSearch() {
  const [state, formAction] = useActionState(searchMusicByArtist, initialState);
  const { toast } = useToast();
  const { playSong } = useMusic();

  useEffect(() => {
    if (state.message && (!state.songs || state.songs.length === 0)) {
       toast({
        title: "No results",
        description: state.message,
        variant: "destructive",
      });
    }
  }, [state, toast]);

  const handlePlaySong = (song: Song) => {
    if (song.url) {
        playSong(song);
        toast({
            title: "Now Playing",
            description: `${song.title} by ${song.artist}`,
        });
    } else {
        toast({
            title: "Playback Not Available",
            description: `A preview for "${song.title}" is not available.`,
            variant: "destructive",
        });
    }
  }

  return (
    <div className="container mx-auto max-w-md p-4 pt-20">
      <Card className="shadow-2xl shadow-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="text-primary" />
            Search for Music
          </CardTitle>
          <CardDescription>
            Find songs on Spotify and play them directly.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent>
            <Input name="artist" placeholder="e.g., 'Daft Punk', 'M83'" required />
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      {state.songs && state.songs.length > 0 && (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Results for '{state.artist}'</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {state.songs.map((song) => (
                        <div key={song.id} className="flex items-center gap-3 border-b border-border/50 pb-2 last:border-0">
                            <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
                            <div className="flex-1 overflow-hidden">
                                <p className="font-medium truncate">{song.title}</p>
                                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => handlePlaySong(song)} >
                                <Play className="mr-2 h-4 w-4" />
                                Play
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
