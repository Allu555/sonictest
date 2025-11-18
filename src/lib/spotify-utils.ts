
/**
 * Extracts the playlist ID from a Spotify playlist URL.
 * @param url The Spotify playlist URL.
 * @returns The playlist ID or null if not found.
 */
export function extractPlaylistId(url: string): string | null {
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'open.spotify.com' && urlObj.pathname.startsWith('/playlist/')) {
            const pathParts = urlObj.pathname.split('/');
            // Example: /playlist/37i9dQZF1DXcBWIGoYBM5M -> ['', 'playlist', '37i9dQZF1DXcBWIGoYBM5M']
            const playlistId = pathParts[2];
            // A simple check to see if the ID looks like a valid spotify ID (alphanumeric, 22 chars)
            if (playlistId && /^[a-zA-Z0-9]{22}$/.test(playlistId)) {
                return playlistId;
            }
        }
    } catch (e) {
        // Not a valid URL
    }
    return null;
}
