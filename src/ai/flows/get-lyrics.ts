'use server';

/**
 * @fileOverview Fetches the lyrics for a given song.
 *
 * - getLyrics - A function that fetches lyrics.
 * - GetLyricsInput - The input type for the getLyrics function.
 * - GetLyricsOutput - The return type for the getLyrics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetLyricsInputSchema = z.object({
  title: z.string().describe('The title of the song.'),
  artist: z.string().describe('The artist of the song.'),
});

export type GetLyricsInput = z.infer<typeof GetLyricsInputSchema>;

const GetLyricsOutputSchema = z.object({
  lyrics: z.string().optional().describe('The lyrics of the song. Can be null if not found.'),
});

export type GetLyricsOutput = z.infer<typeof GetLyricsOutputSchema>;

export async function getLyrics(
  input: GetLyricsInput
): Promise<GetLyricsOutput> {
  return getLyricsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getLyricsPrompt',
  input: {schema: GetLyricsInputSchema},
  output: {schema: GetLyricsOutputSchema},
  prompt: `You are a music information service. Find the lyrics for the following song.

Song Title: {{{title}}}
Artist: {{{artist}}}

If you find the lyrics, return them in the 'lyrics' field. If you cannot find the lyrics, return null for the 'lyrics' field.`,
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
