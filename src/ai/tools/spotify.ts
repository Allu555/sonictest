'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import SpotifyWebApi from 'spotify-web-api-node';

let spotifyApi: SpotifyWebApi | null = null;
let tokenExpiryTime: number | null = null;

async function getSpotifyApi() {
  if (spotifyApi && tokenExpiryTime && Date.now() < tokenExpiryTime) {
    return spotifyApi;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret || clientSecret === '__FILL_IN_YOUR_SECRET_HERE__') {
    throw new Error(
      'Spotify API credentials are not configured. Please add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to your .env.local file.'
    );
  }

  const api = new SpotifyWebApi({
    clientId,
    clientSecret,
  });

  try {
    const data = await api.clientCredentialsGrant();
    console.log('Successfully retrieved new Spotify access token.');
    api.setAccessToken(data.body['access_token']);
    // Set expiry time to 55 minutes from now (tokens last 60 mins)
    tokenExpiryTime = Date.now() + 55 * 60 * 1000;
    spotifyApi = api;
    return spotifyApi;
  } catch (err: any) {
    console.error(
      'Something went wrong when retrieving an access token from Spotify',
      err
    );
    throw new Error('Failed to authenticate with Spotify API.');
  }
}

const PlaylistSchema = z.object({
    name: z.string(),
    description: z.string(),
    tracks: z.object({
        items: z.array(z.object({
            track: z.any().optional(), // Using any() because the track object is very complex
        })),
    }),
});

export const spotifyTool = ai.defineTool(
  {
    name: 'spotifyTool',
    description: 'Tool to interact with the Spotify API.',
    inputSchema: z.object({
      playlistId: z.string(),
    }),
    outputSchema: PlaylistSchema,
  },
  async ({ playlistId }) => {
    return getPlaylist(playlistId);
  }
);

export async function getPlaylist(playlistId: string) {
    const api = await getSpotifyApi();
    try {
        const playlist = await api.getPlaylist(playlistId);
        // We need to validate the complex spotify object against our simpler Zod schema.
        // This ensures we only return the fields we care about.
        const parsed = PlaylistSchema.parse(playlist.body);
        return parsed;
    } catch(e) {
        console.error(`Error fetching spotify playlist ${playlistId}`, e);
        throw new Error(`Could not fetch playlist ${playlistId} from Spotify.`);
    }
}
