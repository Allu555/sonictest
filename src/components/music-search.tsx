"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { searchMusicByArtist } from "@/app/actions/music";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Search, Loader2, Plus, UploadCloud } from "lucide-react";
import type { SearchFormState } from "@/app/actions/music";
import { useMusic } from "@/hooks/use-music";
import Image from "next/image";
import type { Song } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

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
  const { addSong, songs: librarySongs } = useMusic();
  const [addedSongIds, setAddedSongIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setAddedSongIds(new Set(librarySongs.map(s => s.id)));
  }, [librarySongs]);

  useEffect(() => {
    if (state.message && (!state.songs || state.songs.length === 0)) {
       toast({
        title: "No results",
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

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      if (file.type.startsWith('audio/')) {
        const url = URL.createObjectURL(file);
        getAudioDuration(file).then(duration => {
          const song: Song = {
            id: crypto.randomUUID(),
            title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
            artist: 'Unknown Artist',
            album: 'Uploaded',
            duration: duration,
            albumArt: 'https://picsum.photos/seed/device/300/300',
            albumArtHint: 'abstract art',
            url: url
          };
          addSong(song);
          toast({
            title: "Song Added!",
            description: `${song.title} has been added to your library.`,
          });
        });
      }
    }
    // Reset file input
    if(event.target) {
        event.target.value = "";
    }
  };

  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        window.URL.revokeObjectURL(audio.src);
        resolve(Math.round(audio.duration));
      };
      audio.src = window.URL.createObjectURL(file);
    });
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
            Find new songs by your favorite artists and add them to your library.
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

      <Card className="mt-6">
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <UploadCloud className="text-primary" />
                Upload from Device
            </CardTitle>
            <CardDescription>
                Add songs from your device to your library.
            </CardDescription>
        </CardHeader>
        <CardContent>
             <Label htmlFor="music-upload" className={cn(
                "w-full cursor-pointer",
                "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                "border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
             )}>
                <UploadCloud className="mr-2 h-4 w-4" />
                Choose Files
              </Label>
              <Input
                id="music-upload"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                multiple
                className="sr-only"
              />
        </CardContent>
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
  );
}
