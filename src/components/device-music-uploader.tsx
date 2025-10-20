"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud } from "lucide-react";
import type { Song } from "@/lib/types";
import { useMusic } from "@/hooks/use-music";
import jsmediatags from "jsmediatags";

export function DeviceMusicUploader() {
  const { addSong } = useMusic();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        window.URL.revokeObjectURL(audio.src);
        resolve(Math.round(audio.duration));
      };
      audio.onerror = () => {
        resolve(0); // Resolve with 0 if there's an error loading the file
      };
      audio.src = window.URL.createObjectURL(file);
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      if (file.type.startsWith('audio/')) {
        try {
          const duration = await getAudioDuration(file);
          
          jsmediatags.read(file, {
            onSuccess: (tag) => {
              const tags = tag.tags;
              let albumArt = 'https://picsum.photos/seed/device/300/300';
              let albumArtHint = 'abstract art';
              
              if (tags.picture) {
                try {
                    const { data, format } = tags.picture;
                    let base64String = "";
                    for (let i = 0; i < data.length; i++) {
                      base64String += String.fromCharCode(data[i]);
                    }
                    albumArt = `data:${format};base64,${window.btoa(base64String)}`;
                    albumArtHint = "album cover";
                } catch (e) {
                    console.error("Error processing album art, using placeholder.", e);
                }
              }

              const song: Song = {
                id: crypto.randomUUID(),
                title: tags.title || file.name.replace(/\.[^/.]+$/, ""),
                artist: tags.artist || 'Unknown Artist',
                album: tags.album || 'Uploaded',
                duration: duration || 0,
                albumArt: albumArt,
                albumArtHint: albumArtHint,
                url: URL.createObjectURL(file)
              };

              addSong(song);
              toast({
                title: "Song Added!",
                description: `${song.title} has been added to your library.`,
              });
            },
            onError: (error) => {
               console.error("Could not read metadata:", error);
               const song: Song = {
                id: crypto.randomUUID(),
                title: file.name.replace(/\.[^/.]+$/, ""),
                artist: 'Unknown Artist',
                album: 'Uploaded',
                duration: duration || 0,
                albumArt: 'https://picsum.photos/seed/device/300/300',
                albumArtHint: 'abstract art',
                url: URL.createObjectURL(file)
              };
              addSong(song);
              toast({
                title: "Song Added!",
                description: `${song.title} has been added (metadata not found).`,
              });
            }
          });

        } catch (error) {
          console.error("Error processing file:", error);
          toast({
            title: "Upload Error",
            description: `Could not process ${file.name}.`,
            variant: "destructive",
          });
        }
      }
    }

    if (event.target) {
      event.target.value = "";
    }
  };

  return (
    <Card className="my-4">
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
        <Button onClick={handleUploadClick} className="w-full">
          <UploadCloud className="mr-2 h-4 w-4" />
          Choose Files
        </Button>
        <Input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          multiple
          className="hidden"
        />
      </CardContent>
    </Card>
  );
}
