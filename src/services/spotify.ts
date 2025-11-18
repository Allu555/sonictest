
'use server';

import SpotifyWebApi from 'spotify-web-api-node';

let spotifyApi: SpotifyWebApi | null = null;

// This function initializes the Spotify API client with client credentials.
// It will be called lazily when the API is first needed.
async function initializeSpotifyApi() {
  if (spotifyApi && spotifyApi.getAccessToken()) {
    return spotifyApi;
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
    setTimeout(() => {
        console.log("Refreshing Spotify access token...");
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
 * @returns A list of up to 5 tracks.
 */
export async function searchTracksByArtist(artist: string): Promise<SpotifyApi.TrackObjectFull[]> {
  const api = await initializeSpotifyApi();
  try {
    const data = await api.searchTracks(`artist:${artist}`, { limit: 10 });
    return data.body.tracks?.items || [];
  } catch (err) {
    console.error('Something went wrong while searching tracks', err);
    // If token is expired, try to refresh it once and retry
    if ((err as any).statusCode === 401) {
        console.log("Spotify token expired, refreshing...");
        await initializeSpotifyApi(); // Force refresh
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
    const data = await api.getPlaylistTracks(playlistId, { limit: 20 }); // Limit to 20 tracks for now
    return data.body.items || [];
  } catch (err) {
    console.error('Something went wrong while fetching playlist tracks', err);
     if ((err as any).statusCode === 401) {
        console.log("Spotify token expired, refreshing...");
        await initializeSpotifyApi(); // Force refresh
        const refreshedApi = await initializeSpotifyApi();
        const refreshedData = await refreshedApi.getPlaylistTracks(playlistId, { limit: 20 });
        return refreshedData.body.items || [];
    }
    return [];
  }
}
