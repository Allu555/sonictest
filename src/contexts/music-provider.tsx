"use client";

import type { Song } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';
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
  seek: (time: number) => void;
  progress: number;
  duration: number;
}

export const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider = ({ children }: { children: React.ReactNode }) => {
  const [songs, setSongs] = useState<Song[]>(initialSongs);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  }, []);
  
  const playNext = useCallback(() => {
    if (!currentSong || songs.length === 0) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % songs.length;
    playSong(songs[nextIndex]);
  }, [currentSong, songs, playSong]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
  }, []);

  useEffect(() => {
    if (!currentSong && songs.length > 0) {
      setCurrentSong(songs[0]);
    }
  }, [songs, currentSong]);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentSong) {
        let audioSrc = '';
        if(currentSong.url) {
            audioSrc = currentSong.url;
        } else {
            // For demo purposes, we don't have actual audio files for the initial songs
            // This will result in a 404, but allows the UI to function.
             audioSrc = `/api/music/${currentSong.id}.mp3`;
        }

        if (audio.src !== audioSrc) {
            audio.src = audioSrc;
        }

        if(isPlaying) {
             audio.play().catch(e => console.error("Error playing audio:", e));
        } else {
            audio.pause();
        }
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const setAudioData = () => {
      setDuration(audio.duration);
      setProgress(audio.currentTime);
    }

    const setAudioTime = () => setProgress(audio.currentTime);

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', playNext);
    
    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', playNext);
    }
  }, [playNext]);


  const addSong = useCallback((song: Song) => {
    setSongs(prevSongs => {
      if (prevSongs.some(s => s.id === song.id || (s.title && s.title.toLowerCase() === song.title.toLowerCase() && s.artist === song.artist))) {
        return prevSongs;
      }
      const newSongs = [...prevSongs, song];
      if (!currentSong) {
        setCurrentSong(song);
      }
      return newSongs;
    });
  }, [currentSong]);

  const togglePlayPause = useCallback(() => {
    if (currentSong) {
       if (audioRef.current?.src) {
         setIsPlaying(prev => !prev);
      }
    }
  }, [currentSong]);

  const playPrevious = useCallback(() => {
    if (!currentSong || songs.length === 0) return;
    const currentIndex = songs.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
    playSong(songs[prevIndex]);
  }, [currentSong, songs, playSong]);
  
  const seek = useCallback((time: number) => {
    if (audioRef.current) {
        audioRef.current.currentTime = time;
        setProgress(time);
    }
  }, []);

  return (
    <MusicContext.Provider value={{ songs, addSong, currentSong, isPlaying, playSong, togglePlayPause, playNext, playPrevious, seek, progress, duration }}>
      {children}
    </MusicContext.Provider>
  );
};
