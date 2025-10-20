"use server";

import { generatePlaylistFromMood, GeneratePlaylistFromMoodOutput } from "@/ai/flows/generate-playlist-from-mood";
import { z } from "zod";

const moodSchema = z.object({
  mood: z.string().min(3, "Please enter a mood, e.g., 'happy' or 'workout'"),
});

export type FormState = {
    message: string;
    playlist?: GeneratePlaylistFromMoodOutput['playlist'];
    mood?: string;
};

export async function createPlaylistFromMood(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    const validatedFields = moodSchema.safeParse({
        mood: formData.get("mood"),
    });

    if (!validatedFields.success) {
        return {
            message: validatedFields.error.flatten().fieldErrors.mood?.[0] ?? "Invalid mood.",
        };
    }
    
    const mood = validatedFields.data.mood;

    try {
        const result = await generatePlaylistFromMood({ mood });
        if (result && result.playlist.length > 0) {
            return { message: "Playlist generated successfully!", playlist: result.playlist, mood };
        } else {
            return { message: "Could not generate a playlist for this mood. Try another one!" };
        }
    } catch (error) {
        console.error(error);
        return { message: "An error occurred while generating the playlist." };
    }
}
