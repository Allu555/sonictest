import { config } from 'dotenv';
config();

import '@/ai/flows/generate-playlist-from-mood.ts';
import '@/ai/flows/generate-playlist-from-theme.ts';
import '@/ai/flows/search-music.ts';
import '@/ai/flows/get-lyrics.ts';
import '@/ai/flows/text-to-speech.ts';
