
"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { handleSearch } from "@/app/actions/search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Play, ListPlus } from "lucide-react";
import type { SearchFormState } from "@/app/actions/search";
import { useMusic } from "@/hooks/use-music";
import Image from "next/image";
import type { Song, Playlist } from "@/lib/types";
import { useRouter } from "next/navigation";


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
  const [state, formAction] = useActionState(handleSearch, initialState);
  const { toast } = useToast();
  const { playSong, playPlaylist, addPlaylist } = useMusic();
  const router = useRouter();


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
  };

  const handlePlayAll = () => {
    if (state.songs && state.query) {
      const playlist: Playlist = {
        id: crypto.randomUUID(),
        name: state.query,
        description: `Imported from Spotify`,
        songs: state.songs,
      }
      playPlaylist(playlist);
      toast({
        title: "Now Playing",
        description: `Playing your imported playlist: ${state.query}`,
      });
    }
  }

  const handleSavePlaylist = () => {
    if (state.songs && state.query) {
      const newPlaylist: Playlist = {
        id: crypto.randomUUID(),
        name: state.query,
        description: `Imported from Spotify`,
        songs: state.songs,
      };
      addPlaylist(newPlaylist);
      toast({
        title: "Playlist Saved",
        description: `Your playlist has been saved.`,
      });
      router.push('/playlists');
    }
  }

  const getResultTitle = () => {
    if (!state.query) return "Results";
    if (state.isPlaylist) {
      // It's a long URL, so let's just say what it is
      return "Imported Playlist";
    }
    return `Results for '${state.query}'`;
  }

  return (
    <>
      <Card className="shadow-2xl shadow-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="text-primary" />
            Search for Music
          </CardTitle>
          <CardDescription>
            Find songs by artist or import a Spotify playlist URL.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent>
            <Input name="query" placeholder="e.g., 'Daft Punk' or Spotify URL" required />
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      {state.songs && state.songs.length > 0 && (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>{getResultTitle()}</CardTitle>
                 {state.isPlaylist && (
                     <div className="flex gap-2 pt-2">
                        <Button onClick={handlePlayAll} disabled={state.songs.length === 0}>
                            <Play className="mr-2 h-4 w-4" /> Play All
                        </Button>
                        <Button variant="outline" onClick={handleSavePlaylist}>
                            <ListPlus className="mr-2 h-4 w-4" /> Save Playlist
                        </Button>
                    </div>
                )}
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
    </>
  );
}
