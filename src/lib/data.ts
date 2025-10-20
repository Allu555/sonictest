import type { Album, Artist, Playlist, Song } from './types';
import { PlaceHolderImages } from './placeholder-images';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});

export const songs: Song[] = [
  { id: '1', title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We\'re Dreaming', duration: 243, albumArt: getArt(0).url, albumArtHint: getArt(0).hint },
  { id: '2', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', duration: 200, albumArt: getArt(1).url, albumArtHint: getArt(1).hint },
  { id: '3', title: 'Bohemian Rhapsody', artist: 'Queen', album: 'A Night at the Opera', duration: 355, albumArt: getArt(2).url, albumArtHint: getArt(2).hint },
  { id: '4', title: 'Get Lucky', artist: 'Daft Punk', album: 'Random Access Memories', duration: 369, albumArt: getArt(3).url, albumArtHint: getArt(3).hint },
  { id: '5', title: 'Rolling in the Deep', artist: 'Adele', album: '21', duration: 228, albumArt: getArt(4).url, albumArtHint: getArt(4).hint },
  { id: '6', title: 'Smells Like Teen Spirit', artist: 'Nirvana', album: 'Nevermind', duration: 301, albumArt: getArt(5).url, albumArtHint: getArt(5).hint },
  { id: '7', title: 'Shape of You', artist: 'Ed Sheeran', album: '÷', duration: 233, albumArt: getArt(6).url, albumArtHint: getArt(6).hint },
  { id: '8', title: 'Take On Me', artist: 'a-ha', album: 'Hunting High and Low', duration: 225, albumArt: getArt(7).url, albumArtHint: getArt(7).hint },
  { id: '9', title: 'Uptown Funk', artist: 'Mark Ronson', album: 'Uptown Special', duration: 270, albumArt: getArt(8).url, albumArtHint: getArt(8).hint },
  { id: '10', title: 'Wonderwall', artist: 'Oasis', album: '(What\'s the Story) Morning Glory?', duration: 258, albumArt: getArt(9).url, albumArtHint: getArt(9).hint },
];

export const artists: Artist[] = [
    { id: '1', name: 'M83', artistImage: getArt(0).url, artistImageHint: getArt(0).hint },
    { id: '2', name: 'The Weeknd', artistImage: getArt(1).url, artistImageHint: getArt(1).hint },
    { id: '3', name: 'Queen', artistImage: getArt(2).url, artistImageHint: getArt(2).hint },
    { id: '4', name: 'Daft Punk', artistImage: getArt(3).url, artistImageHint: getArt(3).hint },
    { id: '5', name: 'Adele', artistImage: getArt(4).url, artistImageHint: getArt(4).hint },
    { id: '6', name: 'Nirvana', artistImage: getArt(5).url, artistImageHint: getArt(5).hint },
    { id: '7', name: 'Ed Sheeran', artistImage: getArt(6).url, artistImageHint: getArt(6).hint },
    { id: '8', name: 'a-ha', artistImage: getArt(7).url, artistImageHint: getArt(7).hint },
    { id: '9', name: 'Mark Ronson', artistImage: getArt(8).url, artistImageHint: getArt(8).hint },
    { id: '10', name: 'Oasis', artistImage: getArt(9).url, artistImageHint: getArt(9).hint },
];

export const albums: Album[] = [
    { id: '1', title: 'Hurry Up, We\'re Dreaming', artist: 'M83', albumArt: getArt(0).url, albumArtHint: getArt(0).hint, songs: [songs[0]] },
    { id: '2', title: 'After Hours', artist: 'The Weeknd', albumArt: getArt(1).url, albumArtHint: getArt(1).hint, songs: [songs[1]] },
    { id: '3', title: 'A Night at the Opera', artist: 'Queen', albumArt: getArt(2).url, albumArtHint: getArt(2).hint, songs: [songs[2]] },
    { id: '4', title: 'Random Access Memories', artist: 'Daft Punk', albumArt: getArt(3).url, albumArtHint: getArt(3).hint, songs: [songs[3]] },
    { id: '5', title: '21', artist: 'Adele', albumArt: getArt(4).url, albumArtHint: getArt(4).hint, songs: [songs[4]] },
];

export const playlists: Playlist[] = [
  {
    id: '1',
    name: 'Chill Vibes',
    description: 'Relax and unwind with these mellow tracks.',
    songs: [songs[0], songs[3], songs[4]],
  },
  {
    id: '2',
    name: '80s Rewind',
    description: 'All the best hits from the 80s.',
    songs: [songs[2], songs[7]],
  },
  {
    id: '3',
    name: 'Workout Fuel',
    description: 'Get pumped with these high-energy songs.',
    songs: [songs[1], songs[5], songs[8]],
  },
];
