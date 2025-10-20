"use server";

import { searchMusic, SearchMusicOutput } from "@/ai/flows/search-music";
import { songs as staticSongs } from '@/lib/data';
import { z } from "zod";

const artistSchema = z.object({
  artist: z.string().min(1, "Please enter an artist's name"),
});

export type SearchFormState = {
    message: string;
    songs?: SearchMusicOutput['songs'];
    artist?: string;
};

export async function searchMusicByArtist(
    prevState: SearchFormState,
    formData: FormData
): Promise<SearchFormState> {
    const validatedFields = artistSchema.safeParse({
        artist: formData.get("artist"),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.artist?.[0] ?? "Invalid artist name.",
        };
    }
    
    const artistName = validatedFields.data.artist;

    try {
        // First, check static data
        const existingSongs = staticSongs.filter(song => song.artist.toLowerCase() === artistName.toLowerCase());
        if (existingSongs.length > 0) {
            return { message: `Found ${existingSongs.length} songs.`, songs: existingSongs, artist: artistName };
        }

        // If not in static data, call AI
        const result = await searchMusic({ artist: artistName });

        if (result && result.songs.length > 0) {
            return { message: "Songs found successfully!", songs: result.songs, artist: artistName };
        } else {
            return { message: "Could not find any songs for this artist. Try another one!" };
        }
    } catch (error) {
        console.error(error);
        return { message: "An error occurred while searching for music." };
    }
}
