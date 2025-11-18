
"use server";

import { generatePlaylistFromTheme } from "@/ai/flows/generate-playlist-from-theme";
import { searchMusic } from "@/ai/flows/search-music";
import type { Song } from "@/lib/types";
import { z } from "zod";

const searchSchema = z.object({
  query: z.string().min(1, "Please enter a search query."),
});

export type SearchFormState = {
    message: string;
    songs?: Song[];
    query?: string;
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

    try {
        const result = await searchMusic({ artist: query });
        if (result && result.songs.length > 0) {
            return { message: "Songs found successfully!", songs: result.songs, query: query };
        } else {
            return { message: `Could not find any songs for "${query}". Try another search!` };
        }
    } catch (error) {
        console.error(error);
        return { message: "An error occurred while searching." };
    }
}
