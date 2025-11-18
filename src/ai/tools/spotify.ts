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

const ImageSchema = z.object({
    url: z.string(),
    height: z.number().nullable(),
    width: z.number().nullable(),
});

const ArtistSchema = z.object({
    id: z.string(),
    name: z.string(),
    href: z.string(),
    images: z.array(ImageSchema).optional(),
    popularity: z.number().optional(),
    genres: z.array(z.string()).optional(),
});

const AlbumSchema = z.object({
    id: z.string(),
    name: z.string(),
    images: z.array(ImageSchema),
    artists: z.array(ArtistSchema.pick({ name: true, id: true })),
    release_date: z.string(),
});

const TrackSchema = z.object({
    id: z.string(),
    name: z.string(),
    artists: z.array(ArtistSchema.pick({ name: true, id: true })),
    album: AlbumSchema,
    duration_ms: z.number(),
    explicit: z.boolean(),
    popularity: z.number(),
    preview_url: z.string().nullable(),
});


const PlaylistTrackSchema = z.object({
    track: TrackSchema.nullable(),
});

const PlaylistSchema = z.object({
    name: z.string(),
    description: z.string(),
    tracks: z.object({
        items: z.array(PlaylistTrackSchema),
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
