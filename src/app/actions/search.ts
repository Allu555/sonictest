
"use server";

import { searchMusic } from "@/ai/flows/search-music";
import { generatePlaylistFromTheme } from "@/ai/flows/generate-playlist-from-theme";
import type { Song } from "@/lib/types";
import { z } from "zod";

const searchSchema = z.object({
  query: z.string().min(1, "Please enter a search query."),
});

export type SearchFormState = {
    message: string;
    songs?: Song[];
    query?: string;
    isPlaylist?: boolean;
};

const initialState: SearchFormState = {
  message: "",
};


function extractPlaylistId(url: string): string | null {
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'open.spotify.com' && urlObj.pathname.startsWith('/playlist/')) {
            const pathParts = urlObj.pathname.split('/');
            // Example: /playlist/37i9dQZF1DXcBWIGoYBM5M -> ['', 'playlist', '37i9dQZF1DXcBWIGoYBM5M']
            return pathParts[2] || null;
        }
    } catch (e) {
        // Not a valid URL, will be treated as a search term
    }
    return null;
}


export async function handleSearch(
    prevState: SearchFormState,
    formData: FormData
): Promise<SearchFormState> {
    const validatedFields = searchSchema.safeParse({
        query: formData.get("query"),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.query?.[0] ?? "Invalid search query.",
        };
    }
    
    const query = validatedFields.data.query;
    const playlistId = extractPlaylistId(query);

    try {
        // If a playlist ID is found, treat it as a playlist import.
        // We use the original query (the full URL) as the theme for generatePlaylistFromTheme
        if (playlistId) {
            const result = await generatePlaylistFromTheme({ theme: query });
             if (result && result.songs.length > 0) {
                return { message: "Playlist imported successfully!", songs: result.songs, query: query, isPlaylist: true };
            } else {
                return { message: "Could not import this playlist. It might be private or empty." };
            }
        } else {
            // Otherwise, perform an artist search.
            const result = await searchMusic({ artist: query });
            if (result && result.songs.length > 0) {
                return { message: "Songs found successfully!", songs: result.songs, query: query, isPlaylist: false };
            } else {
                return { message: `Could not find any songs for "${query}". Try another search!` };
            }
        }
    } catch (error) {
        console.error(error);
        return { message: "An error occurred while searching." };
    }
}
