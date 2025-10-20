import BottomNav from '@/components/bottom-nav';
import MusicPlayer from '@/components/music-player';
import { MusicProvider } from '@/contexts/music-provider';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MusicProvider>
      <div className="relative flex min-h-screen flex-col">
        {/* pb-36 provides padding for both the player (20*4=80px) and nav (16*4=64px) -> 144px, pb-36 is 144px */}
        <main className="flex-1 pb-36">
          {children}
        </main>
        <div className="fixed bottom-0 left-0 right-0 z-40 md:left-auto md:right-auto md:w-full md:max-w-md">
          <MusicPlayer />
          <BottomNav />
        </div>
      </div>
    </MusicProvider>
  );
}
