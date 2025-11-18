
'use server';

/**
 * @fileOverview Generates a playlist of songs based on a theme or imports from a Spotify URL.
 *
 * - generatePlaylistFromTheme - A function that generates songs based on a theme or URL.
 * - GeneratePlaylistFromThemeInput - The input type.
 * - GeneratePlaylistFromThemeOutput - The return type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getPlaylistTracks } from '@/services/spotify';
import type { Song } from '@/lib/types';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});

function extractPlaylistId(url: string): string | null {
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'open.spotify.com' && urlObj.pathname.startsWith('/playlist/')) {
            const pathParts = urlObj.pathname.split('/');
            // Example: /playlist/37i9dQZF1DXcBWIGoYBM5M -> ['', 'playlist', '37i9dQZF1DXcBWIGoYBM5M']
            return pathParts[2] || null;
        }
    } catch (e) {
        // Not a valid URL, will be treated as a theme
    }
    return null;
}


const GeneratePlaylistFromThemeInputSchema = z.object({
  theme: z.string().describe('The theme, name of the playlist, or Spotify URL to generate.'),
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
    url: z.string().url().optional().describe("A publicly accessible URL to a short preview of the song audio, if available."),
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
  return flowResult;
}

const prompt = ai.definePrompt({
  name: 'generatePlaylistFromThemePrompt',
  input: {schema: GeneratePlaylistFromThemeInputSchema},
  output: {schema: GeneratePlaylistFromThemeOutputSchema},
  prompt: `You are a music expert and playlist curator. Given a theme or genre generate a list of 10 songs that would fit.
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
    const playlistId = extractPlaylistId(input.theme);

    if (playlistId) {
        const spotifyTracks = await getPlaylistTracks(playlistId);
        const songs: Song[] = spotifyTracks
            .filter(item => item.track && item.track.preview_url)
            .map((item, index) => {
                const track = item.track as SpotifyApi.TrackObjectFull;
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
                    url: track.preview_url!,
                };
            });
        return { songs };
    } else {
        // Fallback to AI generation if it's not a Spotify URL
        const {output} = await prompt(input);
        if (output && output.songs) {
            output.songs = output.songs.map((song, index) => ({
            ...song,
            albumArt: getArt(index).url,
            albumArtHint: getArt(index).hint,
            }));
        }
        return output!;
    }
  }
);
