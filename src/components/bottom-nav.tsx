"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlayCircle, Music, ListMusic, Settings, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Playing', icon: PlayCircle },
  { href: '/library', label: 'Library', icon: Music },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/playlists', label: 'Playlists', icon: ListMusic },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bg-card border-t border-border">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center justify-around">
        {navItems.map((item) => {
          const isActive = item.href === '/' ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-foreground w-16">
              <item.icon className={cn('h-6 w-6', isActive && 'text-primary')} />
              <span className={cn('text-xs truncate', isActive && 'text-primary font-semibold')}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
