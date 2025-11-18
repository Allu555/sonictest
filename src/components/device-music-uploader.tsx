
"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud } from "lucide-react";
import type { Song } from "@/lib/types";
import { useMusic } from "@/hooks/use-music";
import * as mm from 'music-metadata-browser';

function uint8ArrayToBase64(uint8Array: Uint8Array): string {
    let binary = '';
    const len = uint8Array.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(uint8Array[i]);
    }
    return window.btoa(binary);
}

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
          const metadata = await mm.parseBlob(file);
          const duration = await getAudioDuration(file);
          
          let albumArt = 'https://picsum.photos/seed/device/300/300';
          let albumArtHint = 'abstract art';

          if (metadata.common.picture && metadata.common.picture.length > 0) {
            const picture = metadata.common.picture[0];
            const base64String = uint8ArrayToBase64(picture.data);
            albumArt = `data:${picture.format};base64,${base64String}`;
            albumArtHint = 'song cover';
          }

          const song: Song = {
            id: crypto.randomUUID(),
            title: metadata.common.title || file.name.replace(/\.[^/.]+$/, ""),
            artist: metadata.common.artist || 'Unknown Artist',
            album: metadata.common.album || 'Uploaded',
            duration: duration || metadata.format.duration || 0,
            albumArt,
            albumArtHint,
            url: URL.createObjectURL(file)
          };

          addSong(song);
          toast({
            title: "Song Uploaded!",
            description: `${song.title} has been added to the queue.`,
          });

        } catch (error) {
          console.error("Error processing file:", error);
          toast({
            title: "Upload Error",
            description: `Could not process ${file.name}. Adding with basic info.`,
            variant: "destructive",
          });
          // Fallback for files that fail metadata parsing
          try {
             const duration = await getAudioDuration(file);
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
                title: "Song Uploaded!",
                description: `${song.title} has been added to the queue.`,
              });
          } catch (e) {
             toast({
                title: "Upload Failed",
                description: `Could not read ${file.name}.`,
                variant: "destructive",
            });
          }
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
