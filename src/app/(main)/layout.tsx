import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import BottomNav from '@/components/bottom-nav';
import MusicPlayer from '@/components/music-player';
import { MusicProvider } from '@/contexts/music-provider';
import { useIsMobile } from '@/hooks/use-mobile';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MusicProvider>
      <SidebarProvider>
        <Sidebar>
          <BottomNav />
        </Sidebar>
        <div className="md:ml-[3rem] flex flex-col flex-1">
          <main className="flex-1 pb-36 md:pb-24">
            <SidebarInset>
              <div className="md:hidden">
                <SidebarTrigger />
              </div>
              {children}
            </SidebarInset>
          </main>
          <div className="fixed bottom-0 left-0 right-0 z-40 md:left-[3rem] md:bottom-2 md:right-2">
            <MusicPlayer />
          </div>
        </div>
      </SidebarProvider>
    </MusicProvider>
  );
}
