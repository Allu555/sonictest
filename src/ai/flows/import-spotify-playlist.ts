
'use server';
/**
 * @fileOverview Imports a Spotify playlist and generates a corresponding list of songs.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getPlaylist } from '@/ai/tools/spotify';
import type { Song } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});

// Define Zod schemas for input and output
const SpotifyPlaylistInputSchema = z.object({
  playlistId: z.string().describe('The ID of the Spotify playlist to import.'),
});

const SongSchema = z.object({
    id: z.string().describe("A unique ID for the song, derived from the Spotify ID."),
    title: z.string().describe("The title of the song."),
    artist: z.string().describe("The name of the main artist."),
    album: z.string().describe("The album the song belongs to."),
    duration: z.number().describe("The duration of the song in seconds."),
    albumArt: z.string().url().describe("A URL to the album art."),
    albumArtHint: z.string().describe("A short hint for the album art content."),
    url: z.string().url().optional().describe("The preview URL for the song if available.")
});

const SpotifyPlaylistOutputSchema = z.object({
  name: z.string().describe('The name of the playlist.'),
  songs: z.array(SongSchema).describe('A list of songs from the playlist.'),
});

export type ImportSpotifyPlaylistOutput = z.infer<typeof SpotifyPlaylistOutputSchema>;


// Main flow function
const importSpotifyPlaylistFlow = ai.defineFlow(
  {
    name: 'importSpotifyPlaylistFlow',
    inputSchema: SpotifyPlaylistInputSchema,
    outputSchema: SpotifyPlaylistOutputSchema,
  },
  async ({ playlistId }) => {
    console.log(`Importing playlist: ${playlistId}`);

    const playlistData = await getPlaylist(playlistId);

    if (!playlistData) {
      throw new Error('Failed to fetch playlist from Spotify.');
    }

    const songs: Song[] = playlistData.tracks.items
      .map((item, index) => {
        if (!item.track) return null;
        const track = item.track;
        // Find the largest album image, default to a placeholder
        const albumArt = track.album.images.reduce((prev, current) => 
            (prev.height ?? 0) > (current.height ?? 0) ? prev : current, 
            { url: getArt(index).url }
        ).url;
        
        const song: Song = {
          id: track.id,
          title: track.name,
          artist: track.artists.map(a => a.name).join(', '),
          album: track.album.name,
          duration: Math.round(track.duration_ms / 1000),
          albumArt: albumArt || getArt(index).url,
          albumArtHint: 'album cover'
        };
        if (track.preview_url) {
          song.url = track.preview_url;
        }
        return song;
      })
      .filter((song): song is Song => song !== null);

    return {
      name: playlistData.name,
      songs,
    };
  }
);


// Exported wrapper function for client-side use
export async function importSpotifyPlaylist(
  input: z.infer<typeof SpotifyPlaylistInputSchema>
): Promise<ImportSpotifyPlaylistOutput> {
  return importSpotifyPlaylistFlow(input);
}

    