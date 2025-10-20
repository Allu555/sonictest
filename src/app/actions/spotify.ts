"use server";

import { generatePlaylistFromTheme } from "@/ai/flows/generate-playlist-from-theme";
import type { Song } from "@/lib/types";
import { z } from "zod";

const themeSchema = z.object({
  theme: z.string().min(3, "Please enter a theme, e.g., 'Lofi beats' or 'Today's Top Hits'"),
});

export type SpotifyFormState = {
    message: string;
    songs?: Song[];
    theme?: string;
};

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
