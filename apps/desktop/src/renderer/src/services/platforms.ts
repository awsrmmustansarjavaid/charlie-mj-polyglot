import type { NativePlatform } from '@pkg/shared-types/src';

export interface PlatformInfo { id: NativePlatform; label: string; url: string; accent: string; tagline: string }

export const PLATFORMS: PlatformInfo[] = [
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/', accent: '#e1306c', tagline: 'Home feed, stories, reels' },
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/', accent: '#25f4ee', tagline: 'For You, vertical viewer' },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/', accent: '#4a8cff', tagline: 'Feed, pages, groups' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/', accent: '#ff3b3b', tagline: 'Videos, shorts, transcripts' },
];

export const platformInfo = (id: NativePlatform): PlatformInfo => PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0]!;
