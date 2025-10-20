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
  const songsRef = useRef(songs);
  const currentSongRef = useRef(currentSong);

  useEffect(() => {
    songsRef.current = songs;
  }, [songs]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
  }, []);
  
  const playNext = useCallback(() => {
    const currentSongs = songsRef.current;
    const currentPlayingSong = currentSongRef.current;

    if (!currentPlayingSong || currentSongs.length === 0) return;
    const currentIndex = currentSongs.findIndex(s => s.id === currentPlayingSong.id);
    const nextIndex = (currentIndex + 1) % currentSongs.length;
    playSong(currentSongs[nextIndex]);
  }, [playSong]);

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
            audio.currentTime = 0;
            setProgress(0);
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

    const handleSongEnd = () => playNext();

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleSongEnd);
    
    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', handleSongEnd);
    }
  }, [playNext]);


  const addSong = useCallback((song: Song) => {
    setSongs(prevSongs => {
      if (prevSongs.some(s => s.id === song.id || (s.title && s.title.toLowerCase() === song.title.toLowerCase() && s.artist === song.artist))) {
        return prevSongs;
      }
      const newSongs = [...prevSongs, song];
      if (!currentSongRef.current) {
        setCurrentSong(song);
      }
      return newSongs;
    });
  }, []);

  const togglePlayPause = useCallback(() => {
    if (currentSong) {
       if (audioRef.current?.src) {
         setIsPlaying(prev => !prev);
      }
    }
  }, [currentSong]);

  const playPrevious = useCallback(() => {
    const currentSongs = songsRef.current;
    const currentPlayingSong = currentSongRef.current;
    if (!currentPlayingSong || currentSongs.length === 0) return;
    const currentIndex = currentSongs.findIndex(s => s.id === currentPlayingSong.id);
    const prevIndex = (currentIndex - 1 + currentSongs.length) % currentSongs.length;
    playSong(currentSongs[prevIndex]);
  }, [playSong]);
  
  const seek = useCallback((time: number) => {
    if (audioRef.current && isFinite(time)) {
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
