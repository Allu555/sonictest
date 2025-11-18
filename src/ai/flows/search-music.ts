
"use server";

/**
 * @fileOverview Searches for music by a given artist using Genkit AI.
 *
 * - searchMusic - A function that searches for songs by an artist.
 * - SearchMusicInput - The input type for the searchMusic function.
 * - SearchMusicOutput - The return type for the searchMusic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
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
    id: z.string().describe("A unique ID for the song, can be a random string."),
    title: z.string().describe("The title of the song."),
    artist: z.string().describe("The name of the artist."),
    album: z.string().describe("The album the song belongs to."),
    duration: z.number().describe("The duration of the song in seconds."),
});

const SearchMusicOutputSchema = z.object({
  songs: z
    .array(SongSchema)
    .describe('A list of songs by the given artist.'),
});

export type SearchMusicOutput = z.infer<typeof SearchMusicOutputSchema>;

export async function searchMusic(
  input: SearchMusicInput
): Promise<SearchMusicOutput> {
  const flowResult = await searchMusicFlow(input);
  if (flowResult.songs) {
    flowResult.songs = flowResult.songs.map((song, index) => ({
      ...song,
      albumArt: getArt(index).url,
      albumArtHint: getArt(index).hint,
      // AI doesn't provide URLs, so we leave it undefined.
      // Playback will be disabled for these in the UI.
    }));
  }
  return flowResult;
}

const prompt = ai.definePrompt({
    name: 'searchMusicPrompt',
    input: { schema: SearchMusicInputSchema },
    output: { schema: SearchMusicOutputSchema },
    prompt: `You are a music expert. Given an artist's name, generate a list of 10 of their most popular songs.
For each song, provide a unique ID, title, artist, album, and duration in seconds.

Artist: {{{artist}}}

Respond with a JSON object containing a 'songs' array.`,
});


const searchMusicFlow = ai.defineFlow(
  {
    name: 'searchMusicFlow',
    inputSchema: SearchMusicInputSchema,
    outputSchema: SearchMusicOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
