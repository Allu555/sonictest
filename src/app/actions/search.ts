
"use server";

import { searchMusic } from "@/ai/flows/search-music";
import { generatePlaylistFromTheme } from "@/ai/flows/generate-playlist-from-theme";
import type { Song } from "@/lib/types";
import { z } from "zod";
import { extractPlaylistId } from "@/lib/spotify-utils";
import { getPlaylistDetails } from "@/services/spotify";


const searchSchema = z.object({
  query: z.string().min(1, "Please enter a search query."),
});

export type SearchFormState = {
    message: string;
    songs?: Song[];
    query?: string;
    isPlaylist?: boolean;
    playlistName?: string;
};

const initialState: SearchFormState = {
  message: "",
};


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
        if (playlistId) {
            const playlistDetails = await getPlaylistDetails(playlistId);
            const result = await generatePlaylistFromTheme({ theme: query });
             if (result && result.songs.length > 0) {
                return { 
                    message: "Playlist imported successfully!", 
                    songs: result.songs, 
                    query: query, 
                    isPlaylist: true,
                    playlistName: playlistDetails?.name || 'Imported Playlist'
                };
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
