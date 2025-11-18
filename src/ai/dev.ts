import { config } from 'dotenv';
config({ path: '.env.local' });

import '@/ai/flows/generate-playlist-from-mood.ts';
import '@/ai/flows/generate-playlist-from-theme.ts';
import '@/ai/flows/search-music.ts';
import '@/ai/flows/get-lyrics.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/import-spotify-playlist.ts';
