export interface Category {
  slug: string;
  name: string;
  iconUrl: string;
}

export interface Video {
  title: string;
  mediaUrl: string;
  mediaType: 'YOUTUBE' | 'MP4';
  thumbnailUrl: string;
  slug: string;
  category: Category;
  duration?: number; // in seconds
  views?: string;
}

export interface CategorizedVideos {
  [categorySlug: string]: Video[];
}

export type PlayerMode = 'hidden' | 'full' | 'theater' | 'mini';

export interface PlayerState {
  mode: PlayerMode;
  currentVideo: Video | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
}

export interface DrawerState {
  position: 'closed' | 'peek' | 'half' | 'full';
}
