
"use client";

import type { Song, Playlist } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

const LIKED_SONGS_PLAYLIST_ID = 'liked-songs';

interface MusicContextType {
  playlists: Playlist[];
  addPlaylist: (playlist: Playlist) => void;
  toggleSongInPlaylist: (song: Song, playlistId: string) => void;
  isSongInPlaylist: (songId: string, playlistId: string) => boolean;
  addSong: (song: Song) => void;
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song, playlist?: Song[]) => void;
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
  const { toast } = useToast();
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
      playSong(song, newQueue);
    }
  }, [currentQueue, currentSong]);

  const playSong = useCallback((song: Song, playlist: Song[] | undefined = undefined) => {
    if (!song.url) {
      toast({
        title: "Playback Not Available",
        description: `A preview for "${song.title}" is not available.`,
        variant: "destructive",
      });
      return;
    }
    
    if (playlist) {
        const playableSongs = playlist.filter(s => s.url);
        setOriginalQueue(playableSongs);
        const startIdx = playableSongs.findIndex(s => s.id === song.id);

        const newQueue = isShuffled 
            ? [song, ...playableSongs.filter(s => s.id !== song.id).sort(() => Math.random() - 0.5)] 
            : (startIdx !== -1 ? playableSongs.slice(startIdx) : [song]);
        setCurrentQueue(newQueue);
    } else if (currentQueue.every(s => s.id !== song.id)) {
        const newQueue = [song, ...currentQueue];
        setCurrentQueue(newQueue);
        setOriginalQueue(newQueue);
    } else {
        const startIdx = currentQueue.findIndex(s => s.id === song.id);
        if (startIdx > 0) {
            setCurrentQueue(currentQueue.slice(startIdx));
        }
    }

    setCurrentSong(song);
    setIsPlaying(true);
  }, [isShuffled, currentQueue, toast]);

  const playPlaylist = useCallback((playlist: Playlist) => {
    const playableSongs = playlist.songs.filter(s => s.url);
    if (playableSongs.length > 0) {
      playSong(playableSongs[0], playableSongs);
    } else {
      toast({
        title: "Empty Playlist",
        description: "This playlist has no playable songs.",
        variant: "destructive"
      });
    }
  }, [playSong, toast]);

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
    let nextIndex = currentIndex + 1;

    while(nextIndex < queue.length && !queue[nextIndex].url) {
      console.warn(`Skipping unplayable song: ${queue[nextIndex].title}`);
      nextIndex++;
    }

    if (nextIndex < queue.length) {
      const nextSong = queue[nextIndex];
      setCurrentSong(nextSong);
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
             const currentIdx = originalQueue.findIndex(s => s.id === currentSongRef.current?.id);
             if (currentIdx !== -1) {
                 setCurrentQueue(originalQueue.slice(currentIdx));
             } else {
                 setCurrentQueue(originalQueue);
             }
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
        playNext();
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
    setPlaylists(prev => [...prev.filter(p => p.id !== playlist.id), playlist]);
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
            playSong(firstPlayable, currentQueue);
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
    let prevIndex = currentIndex - 1;
    
    if (prevIndex < 0) {
      // Find the previous playable song from original queue if not in shuffled
      const originalIndex = originalQueue.findIndex(s => s.id === currentPlayingSong.id);
      if (originalIndex > 0) {
        prevIndex = originalIndex - 1;
        playSong(originalQueue[prevIndex], originalQueue);
        return;
      } else {
        // Loop to end of current queue if at the start
        prevIndex = queue.length - 1; 
      }
    }

    playSong(queue[prevIndex], queue);
  }, [playSong, originalQueue]);
  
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
        addSong,
        currentSong, 
        isPlaying, 
        playSong, 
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
