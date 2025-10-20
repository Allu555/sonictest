"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlayCircle, Music, ListMusic, Settings, Search, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/components/ui/sidebar';
import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

const navItems = [
  { href: '/', label: 'Playing', icon: PlayCircle },
  { href: '/library', label: 'Library', icon: Music },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/playlists', label: 'Playlists', icon: ListMusic },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const NavLink = ({ item, isMobile }: { item: { href: string, label: string, icon: LucideIcon }, isMobile: boolean }) => {
  const pathname = usePathname();
  const isActive = item.href === '/' ? pathname === item.href : pathname.startsWith(item.href);

  if (isMobile) {
    return (
      <Link href={item.href} className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground w-16">
        <item.icon className={cn('h-6 w-6', isActive && 'text-primary')} />
        <span className={cn('text-xs truncate', isActive && 'text-primary font-semibold')}>
          {item.label}
        </span>
      </Link>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={{ children: item.label }}
      >
        <Link href={item.href}>
          <item.icon />
          <span>{item.label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};


export default function BottomNav() {
  const { isMobile } = useSidebar();
  
  if (isMobile) {
    return (
        <nav className="bg-card border-t border-border fixed bottom-0 left-0 right-0 z-30 md:hidden h-16">
            <div className="mx-auto grid h-full max-w-md grid-cols-5 items-center justify-around">
                {navItems.map((item) => <NavLink key={item.href} item={item} isMobile={true} />)}
            </div>
        </nav>
    );
  }

  return (
    <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <NavLink key={item.href} item={item} isMobile={false} />
          ))}
        </SidebarMenu>
    </SidebarContent>
  );
}
