import MusicSearch from '@/components/music-search';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SearchPage() {
    return (
        <>
            <Link href="/library" className="absolute top-4 left-4 z-10">
                <Button variant="ghost" size="icon">
                    <ArrowLeft />
                    <span className="sr-only">Back to Library</span>
                </Button>
            </Link>
            <MusicSearch />
        </>
    );
}
