
"use server";

import { generatePlaylistFromTheme } from "@/ai/flows/generate-playlist-from-theme";
import { importSpotifyPlaylist as importSpotifyPlaylistFlow } from "@/ai/flows/import-spotify-playlist";
import type { Song } from "@/lib/types";
import { z } from "zod";

const themeSchema = z.object({
  theme: z.string().min(3, "Please enter a theme, e.g., 'Lofi beats' or a Spotify URL"),
});

export type SpotifyFormState = {
    message: string;
    songs?: Song[];
    theme?: string;
};

function extractPlaylistIdFromUrl(url: string): string | null {
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'open.spotify.com' && urlObj.pathname.startsWith('/playlist/')) {
            const parts = urlObj.pathname.split('/');
            return parts[2];
        }
    } catch (e) {
        // Not a valid URL, treat as a theme
        return null;
    }
    return null;
}

export async function createPlaylistFromTheme(
    prevState: SpotifyFormState,
    formData: FormData
): Promise<SpotifyFormState> {
    const validatedFields = themeSchema.safeParse({
        theme: formData.get("theme"),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.theme?.[0] ?? "Invalid theme.",
        };
    }
    
    const theme = validatedFields.data.theme;

    try {
        const result = await generatePlaylistFromTheme({ theme });

        if (result && result.songs.length > 0) {
            return { message: "Songs found successfully!", songs: result.songs, theme };
        } else {
            return { message: "Could not generate any songs for this theme. Try another one!" };
        }
    } catch (error) {
        console.error(error);
        return { message: "An error occurred while generating songs." };
    }
}

export async function importSpotifyPlaylist(
    prevState: SpotifyFormState,
    formData: FormData
): Promise<SpotifyFormState> {
    const validatedFields = themeSchema.safeParse({
        theme: formData.get("theme"),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.theme?.[0] ?? "Invalid input.",
        };
    }

    const userInput = validatedFields.data.theme;
    const playlistId = extractPlaylistIdFromUrl(userInput);

    if (!playlistId) {
        return { message: "Invalid Spotify playlist URL. Please provide a valid URL." };
    }

    try {
        const result = await importSpotifyPlaylistFlow({ playlistId });

        if (result && result.songs.length > 0) {
            return { message: `Imported ${result.songs.length} songs.`, songs: result.songs, theme: result.name };
        } else {
            return { message: "Could not import this playlist. It might be private or empty." };
        }
    } catch (error: any) {
        console.error(error);
        return { message: error.message || "An error occurred while importing the playlist." };
    }
}
