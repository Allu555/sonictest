"use client";

import type { Song } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect } from 'react';
import { songs as initialSongs } from '@/lib/data';

interface MusicContextType {
  songs: Song[];
  addSong: (song: Song) => void;
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  progress: number;
  duration: number;
}

export const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider = ({ children }: { children: React.ReactNode }) => {
  const [songs, setSongs] = useState<Song[]>(initialSongs);
  const [currentSong, setCurrentSong] = useState<Song | null>(songs[0] || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const duration = currentSong?.duration || 0;

  const playNext = useCallback(() => {
    if (!currentSong || songs.length === 0) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % songs.length;
    setCurrentSong(songs[nextIndex]);
    setIsPlaying(true);
    setProgress(0);
  }, [currentSong, songs]);

  useEffect(() => {
    if (!currentSong && songs.length > 0) {
      setCurrentSong(songs[0]);
    }
  }, [songs, currentSong]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev < duration) {
            return prev + 1;
          }
          playNext();
          return 0;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, playNext]);

  const addSong = useCallback((song: Song) => {
    setSongs(prevSongs => {
      // Avoid adding duplicates
      if (prevSongs.some(s => s.id === song.id || s.title.toLowerCase() === song.title.toLowerCase())) {
        return prevSongs;
      }
      return [...prevSongs, song];
    });
  }, []);

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (currentSong) {
      setIsPlaying(prev => !prev);
    }
  }, [currentSong]);

  const playPrevious = useCallback(() => {
    if (!currentSong || songs.length === 0) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
    setCurrentSong(songs[prevIndex]);
    setIsPlaying(true);
    setProgress(0);
  }, [currentSong, songs]);

  return (
    <MusicContext.Provider value={{ songs, addSong, currentSong, isPlaying, playSong, togglePlayPause, playNext, playPrevious, progress, duration }}>
      {children}
    </MusicContext.Provider>
  );
};
