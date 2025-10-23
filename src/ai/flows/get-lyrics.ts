'use server';

/**
 * @fileOverview Fetches the lyrics for a given song in a timed format.
 *
 * - getLyrics - A function that fetches lyrics.
 * - GetLyricsInput - The input type for the getLyrics function.
 * - GetLyricsOutput - The return type for the getLyrics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { LyricLine } from '@/lib/types';

const GetLyricsInputSchema = z.object({
  title: z.string().describe('The title of the song.'),
  artist: z.string().describe('The artist of the song.'),
});

export type GetLyricsInput = z.infer<typeof GetLyricsInputSchema>;


const LyricLineSchema = z.object({
    time: z.number().describe("The timestamp for the lyric line in seconds."),
    text: z.string().describe("The text of the lyric line."),
});

const GetLyricsOutputSchema = z.object({
  lyrics: z.array(LyricLineSchema).optional().describe('The timed lyrics of the song as an array of objects with time and text. Can be null if not found.'),
});

export type GetLyricsOutput = z.infer<typeof GetLyricsOutputSchema>;

export async function getLyrics(
  input: GetLyricsInput
): Promise<GetLyricsOutput> {
  const result = await getLyricsFlow(input);
  // Post-processing to sort by time, just in case the model doesn't.
  if (result.lyrics) {
    result.lyrics.sort((a, b) => a.time - b.time);
  }
  return result;
}

const prompt = ai.definePrompt({
  name: 'getLyricsPrompt',
  input: {schema: GetLyricsInputSchema},
  output: {schema: GetLyricsOutputSchema},
  prompt: `You are a music information service. Find the synchronized lyrics for the following song and return them in a structured format with timestamps.

Song Title: {{{title}}}
Artist: {{{artist}}}

Provide the response as a JSON object with a 'lyrics' key, which should be an array of objects. Each object must have a 'time' (in seconds, float) and 'text' property.
Example: { "lyrics": [ { "time": 10.52, "text": "Hello, world" }, { "time": 12.34, "text": "This is a song" } ] }

If you cannot find synchronized lyrics, return an empty array for the 'lyrics' field.`,
});

const getLyricsFlow = ai.defineFlow(
  {
    name: 'getLyricsFlow',
    inputSchema: GetLyricsInputSchema,
    outputSchema: GetLyricsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
