"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SpotifyPlaylistPage() {
    const playlistId = '4voiIh1SGE3o8072P5RMvv';

    return (
        <div className="container mx-auto max-w-md p-4">
            <Link href="/playlists" className="absolute top-4 left-4 z-10">
                <Button variant="ghost" size="icon">
                    <ArrowLeft />
                    <span className="sr-only">Back to Playlists</span>
                </Button>
            </Link>
            <div className="pt-16">
                 <Card>
                    <CardHeader>
                        <CardTitle>Spotify Playlist</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <iframe
                            title="Spotify Embed: Recommendation Playlist"
                            src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
                            width="100%"
                            height="100%"
                            style={{ minHeight: '360px' }}
                            frameBorder="0"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            loading="lazy"
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
