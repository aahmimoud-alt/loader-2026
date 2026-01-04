export interface DownloadMedia {
  url: string;
  quality: string;
  extension: string;
  size?: string;
  isVideo: boolean;
}

export interface DownloadResult {
  id: string;
  title: string;
  thumbnail?: string;
  source: string; // 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'other'
  medias: DownloadMedia[];
  author?: string;
  timestamp: number;
}

export interface ApiError {
  error: boolean;
  message: string;
  code?: string;
}

export type PlatformType = 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'facebook' | 'snapchat' | 'vimeo' | 'dailymotion' | 'generic';

export interface HistoryItem {
  id: string;
  url: string;
  title: string;
  platform: PlatformType;
  timestamp: number;
  thumbnail?: string;
}