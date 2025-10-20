import type { Album, Artist, Playlist, Song } from './types';
import { PlaceHolderImages } from './placeholder-images';

const getArt = (index: number) => ({
  url: PlaceHolderImages[index % PlaceHolderImages.length].imageUrl,
  hint: PlaceHolderImages[index % PlaceHolderImages.length].imageHint,
});

export const songs: Song[] = [];

export const artists: Artist[] = [];

export const albums: Album[] = [];

export const playlists: Playlist[] = [];
