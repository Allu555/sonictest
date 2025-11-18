
"use client";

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
            return pathParts[2] || null;
        }
    } catch (e) {
        // Not a valid URL
    }
    return null;
}
