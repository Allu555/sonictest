import AiSpotifyPlaylistGenerator from '@/components/ai-spotify-playlist-generator';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ImportPlaylistPage() {
    return (
        <>
            <Link href="/playlists" className="absolute top-4 left-4 z-10">
                <Button variant="ghost" size="icon">
                    <ArrowLeft />
                    <span className="sr-only">Back to Playlists</span>
                </Button>
            </Link>
            <AiSpotifyPlaylistGenerator />
        </>
    );
}
