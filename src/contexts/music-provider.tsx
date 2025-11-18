
"use client";

import type { Song, Playlist } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';

const LIKED_SONGS_PLAYLIST_ID = 'liked-songs';

interface MusicContextType {
  playlists: Playlist[];
  addPlaylist: (playlist: Playlist) => void;
  toggleSongInPlaylist: (song: Song, playlistId: string) => void;
  isSongInPlaylist: (songId: string, playlistId: string) => boolean;
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song, playlist?: Song[]) => void;
  addSong: (song: Song) => void;
  playPlaylist: (playlist: Playlist) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seek: (time: number) => void;
  progress: number;
  duration: number;
  volume: number;
  setVolume: (volume: number) => void;
  repeatMode: 'off' | 'one' | 'all';
  toggleRepeatMode: () => void;
  isShuffled: boolean;
  toggleShuffle: () => void;
  currentQueue: Song[];
  removeFromQueue: (songId: string) => void;
  showLyrics: boolean;
  setShowLyrics: React.Dispatch<React.SetStateAction<boolean>>;
  showQueue: boolean;
  setShowQueue: React.Dispatch<React.SetStateAction<boolean>>;
  audioRef: React.RefObject<HTMLAudioElement>;
  analyserRef: React.RefObject<AnalyserNode | undefined>;
}

export const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const useMusic = () => {
  const context = React.useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};

export const MusicProvider = ({ children }: { children: React.ReactNode }) => {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const likedSongs: Playlist = { id: LIKED_SONGS_PLAYLIST_ID, name: 'Liked Songs', description: 'Your favorite tracks', songs: [] };
    return [likedSongs];
  });
  
  const [currentQueue, setCurrentQueue] = useState<Song[]>([]);
  const [originalQueue, setOriginalQueue] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [volume, setVolumeState] = useState(1);
  const [repeatMode, setRepeatMode] = useState<'off' | 'one' | 'all'>('off');
  const [isShuffled, setIsShuffled] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  // Refs for stable callbacks
  const currentSongRef = useRef(currentSong);
  const queueRef = useRef(currentQueue);
  const repeatModeRef = useRef(repeatMode);

  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const sourceRef = useRef<MediaElementAudioSourceNode>();

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
    queueRef.current = currentQueue;
  }, [currentQueue]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  const addSong = useCallback((song: Song) => {
    const newQueue = [song, ...currentQueue.filter(s => s.id !== song.id)];
    setCurrentQueue(newQueue);
    setOriginalQueue(newQueue);
    if (!currentSong) {
      playSong(song);
    }
  }, [currentQueue, currentSong]);

  const playSong = useCallback((song: Song, playlist: Song[] | undefined = undefined) => {
    if (!song.url) {
      console.error(`No playable URL for song: ${song.title}`);
      return;
    }
    
    if (playlist) {
        setOriginalQueue(playlist);
        const startIdx = playlist.findIndex(s => s.id === song.id);
        const newQueue = isShuffled ? [song, ...playlist.filter(s => s.id !== song.id).sort(() => Math.random() - 0.5)] : playlist.slice(startIdx);
        setCurrentQueue(newQueue);
    } else if (currentQueue.every(s => s.id !== song.id)) {
        const newQueue = [song, ...currentQueue];
        setCurrentQueue(newQueue);
        setOriginalQueue(newQueue);
    }

    setCurrentSong(song);
    setIsPlaying(true);
  }, [isShuffled, currentQueue]);

  const playPlaylist = useCallback((playlist: Playlist) => {
    const playableSongs = playlist.songs.filter(s => s.url);
    if (playableSongs.length > 0) {
      playSong(playableSongs[0], playableSongs);
    }
  }, [playSong]);

  const playNext = useCallback(() => {
    const queue = queueRef.current;
    const currentPlayingSong = currentSongRef.current;

    if (!currentPlayingSong || queue.length === 0) return;

    if (repeatModeRef.current === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      return;
    }
    
    const currentIndex = queue.findIndex(s => s.id === currentPlayingSong.id);
    const nextIndex = (currentIndex + 1);

    if (nextIndex < queue.length) {
      const nextSong = queue[nextIndex];
      if(nextSong.url) {
        setCurrentSong(nextSong);
      } else {
        console.warn(`Skipping unplayable song: ${nextSong.title}`);
        // This is a simplified skip, a more robust implementation would recursively call playNext
        const nextPlayableIndex = queue.findIndex((i, s) => i > nextIndex && s.url);
        if (nextPlayableIndex !== -1) setCurrentSong(queue[nextPlayableIndex]);
        else setIsPlaying(false);
      }
    } else if (repeatModeRef.current === 'all') {
      const firstPlayable = queue.find(s => s.url);
      if (firstPlayable) setCurrentSong(firstPlayable);
      else setIsPlaying(false);
    } else {
      setIsPlaying(false);
    }
  }, []);

  const toggleShuffle = () => {
    setIsShuffled(prev => {
        const newIsShuffled = !prev;
        if (newIsShuffled) {
            const current = currentSongRef.current;
            if (!current) return newIsShuffled;
            const shuffled = [...originalQueue.filter(s => s.id !== current.id)].sort(() => Math.random() - 0.5);
            setCurrentQueue([current, ...shuffled]);

        } else {
             setCurrentQueue(originalQueue);
        }
        return newIsShuffled;
    });
  };

  const toggleRepeatMode = () => {
    setRepeatMode(prev => {
        if (prev === 'off') return 'all';
        if (prev === 'all') return 'one';
        return 'off';
    });
  };

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = 'anonymous';
      
      const audioEl = audioRef.current;
      
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        
        sourceRef.current = audioContextRef.current.createMediaElementSource(audioEl);
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      } catch (e) {
        console.error("Could not create audio context", e)
      }
    }
  }, []);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentSong) {
      const audioSrc = currentSong.url;
  
      if (!audioSrc) {
        setIsPlaying(false);
        playNext(); // Automatically skip to the next song
        return;
      }
  
      if (audio.src !== audioSrc) {
        audio.src = audioSrc;
        setProgress(0);
      }
  
      if (isPlaying) {
        audio.play().catch(e => {
          console.error("Error playing audio:", e);
          setIsPlaying(false);
        });
      } else {
        audio.pause();
      }
  
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
    } else if (audio && !currentSong) {
      audio.pause();
      audio.src = '';
    }
  }, [currentSong, isPlaying, playNext]);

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

  const addPlaylist = useCallback((playlist: Playlist) => {
    setPlaylists(prev => [...prev, playlist]);
  }, []);

  const isSongInPlaylist = useCallback((songId: string, playlistId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    return playlist?.songs.some(s => s.id === songId) ?? false;
  }, [playlists]);

  const toggleSongInPlaylist = useCallback((song: Song, playlistId: string) => {
    setPlaylists(prev => prev.map(p => {
        if (p.id === playlistId) {
            const songExists = p.songs.some(s => s.id === song.id);
            if (songExists) {
                return { ...p, songs: p.songs.filter(s => s.id !== song.id) };
            } else {
                return { ...p, songs: [...p.songs, song] };
            }
        }
        return p;
    }));
  }, []);


  const togglePlayPause = useCallback(() => {
    if (currentSong) {
       if (audioRef.current?.src || currentSong.url) {
         setIsPlaying(prev => !prev);
      }
    } else {
        const firstPlayable = currentQueue.find(s => s.url);
        if (firstPlayable) {
            playSong(firstPlayable);
        }
    }
  }, [currentSong, currentQueue, playSong]);

  const playPrevious = useCallback(() => {
    const queue = queueRef.current;
    const currentPlayingSong = currentSongRef.current;
    if (!currentPlayingSong || queue.length === 0) return;

    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentIndex = queue.findIndex(s => s.id === currentPlayingSong.id);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    playSong(queue[prevIndex]);
  }, [playSong]);
  
  const seek = useCallback((time: number) => {
    if (audioRef.current && isFinite(time)) {
        audioRef.current.currentTime = time;
        setProgress(time);
    }
  }, []);

  const setVolume = useCallback((vol: number) => {
      if(audioRef.current && isFinite(vol)) {
          audioRef.current.volume = vol;
          setVolumeState(vol);
      }
  }, []);

  const removeFromQueue = useCallback((songId: string) => {
    if (currentSongRef.current?.id === songId) {
      playNext();
    }
    setCurrentQueue(prev => prev.filter(s => s.id !== songId));
    setOriginalQueue(prev => prev.filter(s => s.id !== songId));
  }, [playNext]);

  return (
    <MusicContext.Provider value={{ 
        playlists,
        addPlaylist,
        toggleSongInPlaylist,
        isSongInPlaylist,
        currentSong, 
        isPlaying, 
        playSong, 
        addSong,
        playPlaylist,
        togglePlayPause, 
        playNext, 
        playPrevious, 
        seek, 
        progress, 
        duration,
        volume,
        setVolume,
        repeatMode,
        toggleRepeatMode,
        isShuffled,
        toggleShuffle,
        currentQueue,
        removeFromQueue,
        showLyrics,
        setShowLyrics,
        showQueue,
        setShowQueue,
        audioRef,
        analyserRef,
    }}>
      {children}
    </MusicContext.Provider>
  );
};
