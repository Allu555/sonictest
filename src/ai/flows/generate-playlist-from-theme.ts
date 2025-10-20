'use server';

/**
 * @fileOverview Generates a playlist of songs based on a theme.
 *
 * - generatePlaylistFromTheme - A function that generates songs based on a theme.
 * - GeneratePlaylistFromThemeInput - The input type.
 * - GeneratePlaylistFromThemeOutput - The return type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});

const GeneratePlaylistFromThemeInputSchema = z.object({
  theme: z.string().describe('The theme or name of the playlist to generate.'),
});

export type GeneratePlaylistFromThemeInput = z.infer<typeof GeneratePlaylistFromThemeInputSchema>;

const SongSchema = z.object({
    id: z.string().describe("A unique ID for the song, can be a random string."),
    title: z.string().describe("The title of the song."),
    artist: z.string().describe("The name of the artist."),
    album: z.string().describe("The album the song belongs to."),
    duration: z.number().describe("The duration of the song in seconds."),
    albumArt: z.string().url().describe("A URL to the album art."),
    albumArtHint: z.string().describe("A short hint for the album art content."),
});

const GeneratePlaylistFromThemeOutputSchema = z.object({
  songs: z
    .array(SongSchema)
    .describe('A list of songs that match the given theme.'),
});

export type GeneratePlaylistFromThemeOutput = z.infer<typeof GeneratePlaylistFromThemeOutputSchema>;

export async function generatePlaylistFromTheme(
  input: GeneratePlaylistFromThemeInput
): Promise<GeneratePlaylistFromThemeOutput> {
  const flowResult = await generatePlaylistFromThemeFlow(input);
  // Augment with placeholder images
  if (flowResult.songs) {
    flowResult.songs = flowResult.songs.map((song, index) => ({
      ...song,
      albumArt: getArt(index).url,
      albumArtHint: getArt(index).hint,
    }));
  }
  return flowResult;
}

const prompt = ai.definePrompt({
  name: 'generatePlaylistFromThemePrompt',
  input: {schema: GeneratePlaylistFromThemeInputSchema},
  output: {schema: GeneratePlaylistFromThemeOutputSchema},
  prompt: `You are a music expert and playlist curator. Given a theme, genre, or the name of a public playlist (like from Spotify), generate a list of 10 songs that would fit.
For each song, provide a unique ID, title, artist, album, and duration in seconds.

Theme: {{{theme}}}

Respond with a JSON object containing a 'songs' array.`,
});

const generatePlaylistFromThemeFlow = ai.defineFlow(
  {
    name: 'generatePlaylistFromThemeFlow',
    inputSchema: GeneratePlaylistFromThemeInputSchema,
    outputSchema: GeneratePlaylistFromThemeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
