
"use client";

import type { Song, Playlist } from '@/lib/types';
import React, { createContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { initiateAnonymousSignIn, useAuth } from '@/firebase';
import { textToSpeech } from '@/ai/flows/text-to-speech';

const LIKED_SONGS_PLAYLIST_ID = 'liked-songs';

interface MusicContextType {
  songs: Song[];
  playlists: Playlist[];
  addSong: (song: Song) => void;
  deleteSong: (songId: string) => void;
  addPlaylist: (playlist: Omit<Playlist, 'songs'>) => void;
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
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [localSongs, setLocalSongs] = useState<Song[]>([]);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState<Record<string, boolean>>({});


  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const firestoreSongsQuery = useMemo(() =>
    user ? collection(firestore, 'users', user.uid, 'songs') : null
  , [firestore, user]);
  const { data: firestoreSongsData } = useCollection<Song>(firestoreSongsQuery);
  const firestoreSongs = firestoreSongsData || [];
  
  const allSongs = useMemo(() => {
    const combined = [...firestoreSongs, ...localSongs];
    const uniqueSongs = Array.from(new Map(combined.map(song => [song.id, song])).values());
    return uniqueSongs;
  }, [firestoreSongs, localSongs]);
  
  const playlistsQuery = useMemo(() =>
    user ? collection(firestore, 'users', user.uid, 'playlists') : null
  , [firestore, user]);
  const { data: playlistsData } = useCollection<Omit<Playlist, 'songs'>>(playlistsQuery);

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  
  useEffect(() => {
      if (playlistsData) {
        const getSongsForPlaylist = (p: Omit<Playlist, 'songs'> & { songIds?: string[] }): Song[] => {
            return (p.songIds || []).map(songId => allSongs.find(s => s.id === songId)).filter(Boolean) as Song[];
        }

        const fullPlaylists = playlistsData.map(p => ({
            ...p,
            songs: getSongsForPlaylist(p)
        }));
        
        setPlaylists(fullPlaylists);
    }
  }, [playlistsData, allSongs]);

  useEffect(() => {
    if (user && firestore && playlistsData) {
      const likedSongsPlaylistExists = playlistsData.some(p => p.id === LIKED_SONGS_PLAYLIST_ID);
      if (!likedSongsPlaylistExists) {
        const likedSongsDoc = doc(firestore, 'users', user.uid, 'playlists', LIKED_SONGS_PLAYLIST_ID);
        setDocumentNonBlocking(likedSongsDoc, { id: LIKED_SONGS_PLAYLIST_ID, name: 'Liked Songs', description: 'Your favorite tracks', songIds: [] }, { merge: true });
      }
    }
  }, [user, firestore, playlistsData]);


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

  const songsRef = useRef(allSongs);
  const currentSongRef = useRef(currentSong);
  const queueRef = useRef(currentQueue);
  const repeatModeRef = useRef(repeatMode);

  const audioContextRef = useRef<AudioContext>();
  const analyserRef = useRef<AnalyserNode>();
  const sourceRef = useRef<MediaElementAudioSourceNode>();

  useEffect(() => {
    songsRef.current = allSongs;
    // Set initial queue
    if(currentQueue.length === 0 && allSongs.length > 0 && !currentSong) {
        setCurrentQueue(allSongs);
    }
  }, [allSongs, currentQueue.length, currentSong]);
  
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
             setCurrentQueue(allSongs);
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
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioEl);
      sourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    }
  }, []);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentSong) {
        let audioSrc = currentSong.url; 

        if (!audioSrc) {
            if (!isGeneratingSpeech[currentSong.id]) {
                setIsGeneratingSpeech(prev => ({ ...prev, [currentSong.id]: true }));
                const query = `Playing a song called ${currentSong.title} by ${currentSong.artist}`;
                textToSpeech(query).then(result => {
                    const newUrl = result.media;
                    if (newUrl) {
                        const newSong = { ...currentSong, url: newUrl };
                        setLocalSongs(prev => [...prev.filter(s => s.id !== newSong.id), newSong]);
                        setCurrentSong(newSong);
                    }
                     setIsGeneratingSpeech(prev => ({ ...prev, [currentSong.id]: false }));
                }).catch(e => {
                  console.error("TTS Error:", e);
                  setIsPlaying(false);
                  setIsGeneratingSpeech(prev => ({ ...prev, [currentSong.id]: false }));
                });
            }
            return;
        }

        if (audio.src !== audioSrc) {
            audio.src = audioSrc;
            audio.currentTime = 0;
            setProgress(0);
        }

        if(isPlaying) {
             audio.play().catch(e => {
                console.error("Error playing audio:", e)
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
  }, [currentSong, isPlaying, isGeneratingSpeech]);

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
    if (song.url) { 
        setLocalSongs(prev => [...prev.filter(s => s.id !== song.id), song]);
    }
    
    if (user && firestore) {
        const songRef = doc(firestore, 'users', user.uid, 'songs', song.id);
        const { url, ...songToSave } = song; 
        setDocumentNonBlocking(songRef, songToSave, { merge: true });
    }
  }, [user, firestore]);

  const deleteSong = useCallback((songId: string) => {
    if (user && firestore) {
        const songRef = doc(firestore, 'users', user.uid, 'songs', songId);
        deleteDocumentNonBlocking(songRef);
    }
    setLocalSongs(prev => prev.filter(s => s.id !== songId));

    if (currentSongRef.current?.id === songId) {
        playNext();
    }
  }, [user, firestore, playNext]);

  const addPlaylist = useCallback((playlist: Omit<Playlist, 'songs'>) => {
    if (!user || !firestore) return;
    const playlistRef = doc(firestore, 'users', user.uid, 'playlists', playlist.id);
    setDocumentNonBlocking(playlistRef, { ...playlist, songIds: [] }, { merge: true });
  }, [user, firestore]);

  const isSongInPlaylist = useCallback((songId: string, playlistId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    return playlist?.songs.some(s => s.id === songId) ?? false;
  }, [playlists]);

  const toggleSongInPlaylist = useCallback((song: Song, playlistId: string) => {
    if (!user || !firestore) return;
    const playlist = playlists.find(p => p.id === playlistId);
    if (!playlist) return;

    const playlistRef = doc(firestore, 'users', user.uid, 'playlists', playlistId);
    const songExists = (playlist.songIds || []).includes(song.id);
    
    let newSongIds;
    if (songExists) {
        newSongIds = (playlist.songIds || []).filter(id => id !== song.id);
    } else {
        newSongIds = [...(playlist.songIds || []), song.id];
        addSong(song);
    }
    setDocumentNonBlocking(playlistRef, { songIds: newSongIds }, { merge: true });

  }, [user, firestore, playlists, addSong]);


  const togglePlayPause = useCallback(() => {
    if (currentSong) {
       if (audioRef.current?.src || !currentSong.url) {
         setIsPlaying(prev => !prev);
      }
    } else if(allSongs && allSongs.length > 0) {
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
        playlists,
        addSong,
        deleteSong,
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

    