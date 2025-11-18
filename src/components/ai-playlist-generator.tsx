
"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { createPlaylistFromTheme } from "@/app/actions/spotify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Play, Loader2, ListPlus } from "lucide-react";
import type { SpotifyFormState } from "@/app/actions/spotify";
import { useMusic } from "@/hooks/use-music";
import Image from "next/image";
import type { Song, Playlist } from "@/lib/types";
import { useRouter } from "next/navigation";


const initialState: SpotifyFormState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
      Generate Playlist
    </Button>
  );
}

export default function AiPlaylistGenerator() {
  const [state, formAction] = useActionState(createPlaylistFromTheme, initialState);
  const { toast } = useToast();
  const { playPlaylist, addPlaylist } = useMusic();
  const router = useRouter();
  const [generatedPlaylist, setGeneratedPlaylist] = useState<Playlist | null>(null);

  useEffect(() => {
    if (!state.message) return;
    
    if (state.songs && state.theme && state.songs.length > 0) {
      toast({
        title: "Success!",
        description: state.message,
      });
      const newPlaylist: Playlist = {
        id: crypto.randomUUID(),
        name: state.theme,
        description: `A playlist generated based on the theme: "${state.theme}"`,
        songs: state.songs,
      };
      setGeneratedPlaylist(newPlaylist);
    } else {
       toast({
        title: "Uh oh!",
        description: state.message,
        variant: "destructive",
      });
      setGeneratedPlaylist(null);
    }
  }, [state, toast]);

  const handlePlayAll = () => {
    if (generatedPlaylist) {
      playPlaylist(generatedPlaylist);
      toast({
        title: "Now Playing",
        description: `Playing your generated playlist: ${generatedPlaylist.name}`,
      });
    }
  }

  const handleSavePlaylist = () => {
    if (generatedPlaylist) {
      addPlaylist(generatedPlaylist);
      toast({
        title: "Playlist Saved",
        description: `"${generatedPlaylist.name}" has been saved to your playlists.`,
      });
      router.push('/playlists');
    }
  }

  return (
    <div className="container mx-auto max-w-md p-4 pt-20">
      <Card className="shadow-2xl shadow-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            AI Playlist Generator
          </CardTitle>
          <CardDescription>
            Enter a theme, genre, or public playlist URL (e.g., from Spotify) to generate a playlist.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent>
            <Input name="theme" placeholder="e.g., 'Lofi beats', '80s rock anthems'" required />
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>

      {generatedPlaylist && (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle>Generated Playlist: '{generatedPlaylist.name}'</CardTitle>
                 <div className="flex gap-2 pt-2">
                    <Button onClick={handlePlayAll} disabled={generatedPlaylist.songs.length === 0}>
                        <Play className="mr-2 h-4 w-4" /> Play All
                    </Button>
                    <Button variant="outline" onClick={handleSavePlaylist}>
                        <ListPlus className="mr-2 h-4 w-4" /> Save Playlist
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {generatedPlaylist.songs.map((song) => (
                        <div key={song.id} className="flex items-center gap-3 border-b border-border/50 pb-2 last:border-0">
                           <Image src={song.albumArt} alt={song.album} width={40} height={40} className="rounded" data-ai-hint={song.albumArtHint} />
                            <div className="flex-1 overflow-hidden">
                                <p className="font-medium truncate">{song.title}</p>
                                <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                            </div>
                             <p className="text-sm text-muted-foreground">
                                {Math.floor(song.duration / 60)}:{String(song.duration % 60).padStart(2, '0')}
                            </p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
