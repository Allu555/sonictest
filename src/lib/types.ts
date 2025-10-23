export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  albumArt: string; // url to image
  albumArtHint: string;
  url?: string; // local object URL for uploaded files
};

export type Artist = {
  id: string;
  name: string;
  artistImage: string;
  artistImageHint: string;
};

export type Album = {
  id: string;
  title: string;
  artist: string;
  albumArt: string;
  albumArtHint: string;
  songs: Song[];
};

export type Playlist = {
  id: string;
  name: string;
  description: string;
  songs: Song[];
};

export type LyricLine = {
  time: number;
  text: string;
};
