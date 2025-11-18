
'use server';

import SpotifyWebApi from 'spotify-web-api-node';

let spotifyApi: SpotifyWebApi | null = null;
let tokenRefreshTimeout: NodeJS.Timeout | null = null;


// This function initializes the Spotify API client with client credentials.
// It will be called lazily when the API is first needed.
async function initializeSpotifyApi() {
  if (spotifyApi && spotifyApi.getAccessToken()) {
    return spotifyApi;
  }

  // Clear any existing timeout
  if (tokenRefreshTimeout) {
    clearTimeout(tokenRefreshTimeout);
    tokenRefreshTimeout = null;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("Spotify API credentials are not configured in .env.local");
    throw new Error("Spotify API credentials are not configured.");
  }

  const newSpotifyApi = new SpotifyWebApi({
    clientId,
    clientSecret,
  });

  try {
    const data = await newSpotifyApi.clientCredentialsGrant();
    newSpotifyApi.setAccessToken(data.body['access_token']);
    spotifyApi = newSpotifyApi;
    
    // Set a timeout to refresh the token before it expires
    const expiresIn = data.body['expires_in'];
    tokenRefreshTimeout = setTimeout(() => {
        console.log("Refreshing Spotify access token...");
        spotifyApi = null; // Force re-initialization on next call
        initializeSpotifyApi();
    }, (expiresIn - 60) * 1000); // Refresh 1 minute before expiry

    return spotifyApi;
  } catch (err) {
    console.error('Something went wrong when retrieving an access token', err);
    throw new Error("Could not authenticate with Spotify.");
  }
}

/**
 * Searches for tracks on Spotify by artist name.
 * @param artist - The name of the artist to search for.
 * @returns A list of up to 10 tracks.
 */
export async function searchTracksByArtist(artist: string): Promise<SpotifyApi.TrackObjectFull[]> {
  const api = await initializeSpotifyApi();
  try {
    const data = await api.searchTracks(`artist:${artist}`, { limit: 10 });
    return data.body.tracks?.items || [];
  } catch (err: any) {
    console.error('Something went wrong while searching tracks', err);
    // If token is expired, try to refresh it once and retry
    if (err.statusCode === 401) {
        console.log("Spotify token expired, re-initializing...");
        spotifyApi = null; // Force re-initialization
        const refreshedApi = await initializeSpotifyApi();
        const refreshedData = await refreshedApi.searchTracks(`artist:${artist}`, { limit: 10 });
        return refreshedData.body.tracks?.items || [];
    }
    return [];
  }
}


/**
 * Fetches tracks from a Spotify playlist.
 * @param playlistId - The ID of the Spotify playlist.
 * @returns A list of tracks from the playlist.
 */
export async function getPlaylistTracks(playlistId: string): Promise<SpotifyApi.PlaylistTrackObject[]> {
  const api = await initializeSpotifyApi();
  try {
    const data = await api.getPlaylistTracks(playlistId, { limit: 50 }); // Limit to 50 tracks
    return data.body.items || [];
  } catch (err: any) {
    console.error('Something went wrong while fetching playlist tracks', err);
     if (err.statusCode === 401) {
        console.log("Spotify token expired, re-initializing...");
        spotifyApi = null; // Force re-initialization
        const refreshedApi = await initializeSpotifyApi();
        const refreshedData = await refreshedApi.getPlaylistTracks(playlistId, { limit: 50 });
        return refreshedData.body.items || [];
    }
    return [];
  }
}

/**
 * Fetches details for a specific Spotify playlist.
 * @param playlistId - The ID of the Spotify playlist.
 * @returns The playlist details or null if not found.
 */
export async function getPlaylistDetails(playlistId: string): Promise<SpotifyApi.SinglePlaylistResponse | null> {
    const api = await initializeSpotifyApi();
    try {
        const data = await api.getPlaylist(playlistId);
        return data.body;
    } catch (err: any) {
        console.error('Something went wrong while fetching playlist details', err);
        if (err.statusCode === 401) {
            console.log("Spotify token expired, re-initializing...");
            spotifyApi = null; // Force re-initialization
            const refreshedApi = await initializeSpotifyApi();
            const refreshedData = await refreshedApi.getPlaylist(playlistId);
            return refreshedData.body;
        }
        return null;
    }
}
