
"use client";

import type { Song, Playlist } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect, useRef } from 'react';

const LIKED_SONGS_PLAYLIST_ID = 'liked-songs';

const initialPlaylists: Playlist[] = [
    {
        id: LIKED_SONGS_PLAYLIST_ID,
        name: 'Liked Songs',
        description: 'Your favorite tracks',
        songs: []
    }
];


interface MusicContextType {
  songs: Song[];
  setSongs: (songs: Song[]) => void;
  addSong: (song: Song) => void;
  deleteSong: (songId: string) => void;
  playlists: Playlist[];
  addPlaylist: (playlist: Playlist) => void;
  toggleSongInPlaylist: (song: Song, playlistId: string) => void;
  isSongInPlaylist: (songId: string, playlistId: string) => boolean;
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song) => void;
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
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>(initialPlaylists);
  const [currentQueue, setCurrentQueue] = useState<Song[]>([]);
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
  const [isDataLoaded, setIsDataLoaded] = useState(false);


  const songsRef = useRef(allSongs);
  const currentSongRef = useRef(currentSong);
  const queueRef = useRef(currentQueue);
  const repeatModeRef = useRef(repeatMode);

  // Audio visualizer refs
  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const sourceRef = useRef<MediaElementAudioSourceNode>();

  useEffect(() => {
    try {
        const storedSongs = localStorage.getItem('sonicflow-songs');
        const storedPlaylists = localStorage.getItem('sonicflow-playlists');
        if (storedSongs) {
            setAllSongs(JSON.parse(storedSongs));
        }
        if (storedPlaylists) {
            setPlaylists(JSON.parse(storedPlaylists));
        }
    } catch (error) {
        console.error("Failed to load data from localStorage", error);
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (isDataLoaded) {
      try {
        localStorage.setItem('sonicflow-songs', JSON.stringify(allSongs));
      } catch (error) {
        console.error("Failed to save songs to localStorage", error);
      }
    }
  }, [allSongs, isDataLoaded]);

  useEffect(() => {
    if (isDataLoaded) {
       try {
        localStorage.setItem('sonicflow-playlists', JSON.stringify(playlists));
      } catch (error) {
        console.error("Failed to save playlists to localStorage", error);
      }
    }
  }, [playlists, isDataLoaded]);

  useEffect(() => {
    songsRef.current = allSongs;
    // Set initial queue
    if(isDataLoaded && !isShuffled) {
      setCurrentQueue(allSongs);
    }
  }, [allSongs, isDataLoaded, isShuffled]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

   useEffect(() => {
    queueRef.current = currentQueue;
  }, [currentQueue]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  const playSong = useCallback((song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
  }, []);

  const playPlaylist = useCallback((playlist: Playlist) => {
    if (playlist.songs.length > 0) {
      setCurrentQueue(playlist.songs);
      playSong(playlist.songs[0]);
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
      playSong(queue[nextIndex]);
    } else if (repeatModeRef.current === 'all') {
      playSong(queue[0]);
    } else {
      // End of queue
      setIsPlaying(false);
      setCurrentSong(null);
    }
  }, [playSong]);

  const toggleShuffle = () => {
    setIsShuffled(prev => {
        const newIsShuffled = !prev;
        if (newIsShuffled) {
            const current = currentSongRef.current;
            if (!current) {
                setCurrentQueue([...allSongs].sort(() => Math.random() - 0.5));
                return newIsShuffled;
            };

            const shuffled = [...allSongs.filter(s => s.id !== current.id)].sort(() => Math.random() - 0.5);
            const newQueue = [current, ...shuffled];
            setCurrentQueue(newQueue);

        } else {
            // When turning shuffle off, restore original order but keep current song
            const current = currentSongRef.current;
            setCurrentQueue(allSongs);
            if (current) {
               // We don't need to reorder the queue, just set it to all songs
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

      // Setup audio context for visualizer
      const audioEl = audioRef.current;
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioEl);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    }
  }, []);

  useEffect(() => {
    if (!currentSong && allSongs.length > 0) {
        // Automatically play the first song if there's no current song
        // setCurrentSong(allSongs[0]);
        // setCurrentQueue(allSongs);
    } else if (allSongs.length === 0) {
        setCurrentSong(null);
        setCurrentQueue([]);
        setIsPlaying(false);
        if(audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
        }
    }
  }, [allSongs, currentSong]);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentSong) {
        let audioSrc = '';
        if(currentSong.url) {
            audioSrc = currentSong.url;
        } else {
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

        if (audioContextRef.current?.state === 'suspended') {
            audioContextRef.current.resume();
        }
    } else if (audio && !currentSong) {
        audio.pause();
        audio.src = '';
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
    setAllSongs(prevSongs => {
      if (prevSongs.some(s => s.id === song.id || (s.title && s.title.toLowerCase() === song.title.toLowerCase() && s.artist === song.artist))) {
        return prevSongs;
      }
      const newSongs = [...prevSongs, song];
      if (!currentSongRef.current) {
        setCurrentSong(song);
        setCurrentQueue(newSongs);
      }
      if (!isShuffled) {
        setCurrentQueue(newSongs);
      }
      return newSongs;
    });
  }, [isShuffled]);

  const deleteSong = useCallback((songId: string) => {
    setAllSongs(prevSongs => prevSongs.filter(s => s.id !== songId));
    setCurrentQueue(prevQueue => prevQueue.filter(s => s.id !== songId));
     setPlaylists(prev => prev.map(p => ({ ...p, songs: p.songs.filter(s => s.id !== songId) })));
    if (currentSongRef.current?.id === songId) {
        playNext();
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
    setPlaylists(prev => {
        return prev.map(playlist => {
            if (playlist.id === playlistId) {
                const songExists = playlist.songs.some(s => s.id === song.id);
                if (songExists) {
                    return { ...playlist, songs: playlist.songs.filter(s => s.id !== song.id) };
                } else {
                    return { ...playlist, songs: [...playlist.songs, song] };
                }
            }
            return playlist;
        });
    });
  }, []);


  const togglePlayPause = useCallback(() => {
    if (currentSong) {
       if (audioRef.current?.src) {
         setIsPlaying(prev => !prev);
      }
    } else if(allSongs.length > 0) {
        playSong(allSongs[0]);
    }
  }, [currentSong, allSongs, playSong]);

  const playPrevious = useCallback(() => {
    const queue = queueRef.current;
    const currentPlayingSong = currentSongRef.current;
    if (!currentPlayingSong || queue.length === 0) return;
    const currentIndex = queue.findIndex(s => s.id === currentPlayingSong.id);
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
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

  return (
    <MusicContext.Provider value={{ 
        songs: allSongs, 
        setSongs: setAllSongs,
        addSong,
        deleteSong,
        playlists,
        addPlaylist,
        toggleSongInPlaylist,
        isSongInPlaylist,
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

    