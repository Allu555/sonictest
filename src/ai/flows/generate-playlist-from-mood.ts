'use server';

/**
 * @fileOverview Generates a playlist based on a user-selected mood.
 *
 * - generatePlaylistFromMood - A function that generates a playlist based on mood.
 * - GeneratePlaylistFromMoodInput - The input type for the generatePlaylistFromMood function.
 * - GeneratePlaylistFromMoodOutput - The return type for the generatePlaylistFromMood function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePlaylistFromMoodInputSchema = z.object({
  mood: z.string().describe('The mood for which to generate the playlist.'),
});

export type GeneratePlaylistFromMoodInput = z.infer<typeof GeneratePlaylistFromMoodInputSchema>;

const GeneratePlaylistFromMoodOutputSchema = z.object({
  playlist: z
    .array(z.string())
    .describe('A list of song titles that match the given mood.'),
});

export type GeneratePlaylistFromMoodOutput = z.infer<typeof GeneratePlaylistFromMoodOutputSchema>;

export async function generatePlaylistFromMood(
  input: GeneratePlaylistFromMoodInput
): Promise<GeneratePlaylistFromMoodOutput> {
  return generatePlaylistFromMoodFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePlaylistFromMoodPrompt',
  input: {schema: GeneratePlaylistFromMoodInputSchema},
  output: {schema: GeneratePlaylistFromMoodOutputSchema},
  prompt: `You are a playlist generation expert.  Given a mood, you will generate a playlist of songs that fit that mood.

Mood: {{{mood}}}

Respond with a JSON array of song titles.`, // IMPORTANT: output must be a valid json array of song titles
});

const generatePlaylistFromMoodFlow = ai.defineFlow(
  {
    name: 'generatePlaylistFromMoodFlow',
    inputSchema: GeneratePlaylistFromMoodInputSchema,
    outputSchema: GeneratePlaylistFromMoodOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
