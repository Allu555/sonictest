
"use server";

/**
 * @fileOverview Searches for music by a given artist using the Spotify API.
 *
 * - searchMusic - A function that searches for songs by an artist.
 * - SearchMusicInput - The input type for the searchMusic function.
 * - SearchMusicOutput - The return type for the searchMusic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { searchTracksByArtist } from '@/services/spotify';
import type { Song } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});


const SearchMusicInputSchema = z.object({
  artist: z.string().describe('The artist to search for.'),
});

export type SearchMusicInput = z.infer<typeof SearchMusicInputSchema>;

const SongSchema = z.object({
    id: z.string().describe("A unique ID for the song, from Spotify."),
    title: z.string().describe("The title of the song."),
    artist: z.string().describe("The name of the artist."),
    album: z.string().describe("The album the song belongs to."),
    duration: z.number().describe("The duration of the song in seconds."),
    albumArt: z.string().url().describe("A URL to the album art."),
    albumArtHint: z.string().describe("A short hint for the album art content."),
    url: z.string().url().optional().describe("A publicly accessible URL to a short preview of the song audio, if available."),
});

const SearchMusicOutputSchema = z.object({
  songs: z
    .array(SongSchema)
    .describe('A list of songs by the given artist.'),
});

export type SearchMusicOutput = z.infer<typeof SearchMusicOutputSchema>;

// Define a tool that wraps our Spotify service function
const searchSpotifyTool = ai.defineTool(
  {
    name: 'searchTracksByArtist',
    description: 'Searches Spotify for tracks by a given artist name.',
    inputSchema: z.object({ artist: z.string() }),
    outputSchema: z.any(), // We will map this manually
  },
  async ({ artist }) => {
    return searchTracksByArtist(artist);
  }
);


export async function searchMusic(
  input: SearchMusicInput
): Promise<SearchMusicOutput> {
  const flowResult = await searchMusicFlow(input);
  return flowResult;
}


const searchMusicFlow = ai.defineFlow(
  {
    name: 'searchMusicFlow',
    inputSchema: SearchMusicInputSchema,
    outputSchema: SearchMusicOutputSchema,
    tools: [searchSpotifyTool],
  },
  async (input) => {
    // We don't need a complex prompt. We just call the tool directly.
    const spotifyTracks = await searchTracksByArtist(input.artist);
    
    const songs: Song[] = spotifyTracks
        .filter(track => track.preview_url) // Filter out tracks without a preview_url
        .map((track, index) => {
            const albumArt = track.album.images[0]?.url || getArt(index).url;
            const albumArtHint = track.album.images[0] ? 'album cover' : getArt(index).hint;

            return {
                id: track.id,
                title: track.name,
                artist: track.artists.map(a => a.name).join(', '),
                album: track.album.name,
                duration: Math.round(track.duration_ms / 1000),
                albumArt: albumArt,
                albumArtHint: albumArtHint,
                url: track.preview_url!, // We can use non-null assertion because we filtered
            };
        });

    return { songs };
  }
);
