
import MusicSearch from '@/components/music-search';
import { DeviceMusicUploader } from '@/components/device-music-uploader';

export default function SearchPage() {
    return (
        <div className="container mx-auto max-w-md p-4 pt-20">
            <MusicSearch />
            <DeviceMusicUploader />
        </div>
    );
}
