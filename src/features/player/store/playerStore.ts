import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Video, PlayerMode } from '@/types/video.types';

// Watch history entry
interface WatchHistoryEntry {
  slug: string;
  watchedPercentage: number; // 0-100
  lastWatchedAt: number; // timestamp
}

interface PlayerStore {
  // Player mode
  mode: PlayerMode;
  setMode: (mode: PlayerMode) => void;
  toggleTheaterMode: () => void;

  // Current video
  currentVideo: Video | null;
  setCurrentVideo: (video: Video | null) => void;

  // YouTube IFrame Player API instance
  ytPlayer: any | null;
  setYtPlayer: (player: any) => void;

  // Playback state
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;

  currentTime: number;
  setCurrentTime: (time: number) => void;

  duration: number;
  setDuration: (duration: number) => void;

  bufferedFraction: number;
  setBufferedFraction: (fraction: number) => void;

  volume: number;
  setVolume: (volume: number) => void;

  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;

  // UI state
  showControls: boolean;
  setShowControls: (show: boolean) => void;

  isFullscreen: boolean;
  setIsFullscreen: (fullscreen: boolean) => void;

  isPiP: boolean;
  setIsPiP: (pip: boolean) => void;

  // Watch history
  watchHistory: Record<string, WatchHistoryEntry>;
  updateWatchHistory: (slug: string, percentage: number) => void;
  getWatchProgress: (slug: string) => number;

  // Resume positions (in seconds)
  resumePositions: Record<string, number>;
  saveResumePosition: (slug: string, seconds: number) => void;
  getResumePosition: (slug: string) => number;
  clearResumePosition: (slug: string) => void;

  // Actions
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  skipForward: (seconds?: number) => void;
  skipBackward: (seconds?: number) => void;
  toggleMute: () => void;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  reset: () => void;
}

const initialState = {
  mode: 'hidden' as PlayerMode,
  currentVideo: null,
  ytPlayer: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  bufferedFraction: 0,
  volume: 1,
  isMuted: true, // ⭐ Default to true - desktop requires muted autoplay
  showControls: true,
  isFullscreen: false,
  isPiP: false,
  watchHistory: {},
  resumePositions: {},
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setMode: (mode) => set({ mode }),

      toggleTheaterMode: () => {
        const { mode } = get();
        if (mode === 'full') {
          set({ mode: 'theater' });
        } else if (mode === 'theater') {
          set({ mode: 'full' });
        }
      },

      setCurrentVideo: (video) => {
        set({ currentVideo: video });
        if (video && get().mode === 'hidden') {
          set({ mode: 'full', isPlaying: true });
        }
      },

      setYtPlayer: (player) => set({ ytPlayer: player }),

      setIsPlaying: (playing) => set({ isPlaying: playing }),

      setCurrentTime: (time) => {
        set({ currentTime: time });
        // Update watch history
        const { currentVideo, duration } = get();
        if (currentVideo && duration > 0) {
          const percentage = (time / duration) * 100;
          get().updateWatchHistory(currentVideo.slug, percentage);
        }
      },

      setDuration: (duration) => set({ duration }),

      setBufferedFraction: (fraction) => set({ bufferedFraction: fraction }),

      setVolume: (volume) => {
        const newVolume = Math.max(0, Math.min(1, volume));
        set({ volume: newVolume });
        const { ytPlayer } = get();
        if (ytPlayer && ytPlayer.setVolume) {
          ytPlayer.setVolume(newVolume * 100);
        }
      },

      setIsMuted: (muted) => {
        set({ isMuted: muted });
        const { ytPlayer } = get();
        if (ytPlayer) {
          if (muted) {
            ytPlayer.mute();
          } else {
            ytPlayer.unMute();
          }
        }
      },

      setShowControls: (show) => set({ showControls: show }),

      setIsFullscreen: (fullscreen) => set({ isFullscreen: fullscreen }),

      setIsPiP: (pip) => set({ isPiP: pip }),

      updateWatchHistory: (slug, percentage) => {
        set((state) => ({
          watchHistory: {
            ...state.watchHistory,
            [slug]: {
              slug,
              watchedPercentage: Math.min(percentage, 100),
              lastWatchedAt: Date.now(),
            },
          },
        }));
      },

      getWatchProgress: (slug) => {
        const entry = get().watchHistory[slug];
        return entry ? entry.watchedPercentage : 0;
      },

      saveResumePosition: (slug, seconds) => {
        set((state) => ({
          resumePositions: {
            ...state.resumePositions,
            [slug]: seconds,
          },
        }));
      },

      getResumePosition: (slug) => {
        return get().resumePositions[slug] || 0;
      },

      clearResumePosition: (slug) => {
        set((state) => {
          const newPositions = { ...state.resumePositions };
          delete newPositions[slug];
          return { resumePositions: newPositions };
        });
      },

      play: () => {
        const { ytPlayer } = get();

        // ⭐ Verify player is valid and working
        if (!ytPlayer || !ytPlayer.playVideo) {
          return;
        }

        try {
          // Verify player state is accessible (player is actually loaded)
          const state = ytPlayer.getPlayerState?.();
          if (typeof state !== 'number') {
            return;
          }

          ytPlayer.playVideo();
          set({ isPlaying: true });
        } catch (e) {
          console.error('Error playing video:', e);
        }
      },

      pause: () => {
        const { ytPlayer } = get();

        // ⭐ Verify player is valid and working
        if (!ytPlayer || !ytPlayer.pauseVideo) {
          // Still update UI state even if player command fails
          set({ isPlaying: false });
          return;
        }

        try {
          // Verify player state is accessible (player is actually loaded)
          const state = ytPlayer.getPlayerState?.();
          if (typeof state !== 'number') {
            set({ isPlaying: false });
            return;
          }

          ytPlayer.pauseVideo();
          set({ isPlaying: false });
        } catch (e) {
          console.error('Error pausing video:', e);
          set({ isPlaying: false });
        }
      },

      togglePlay: () => {
        const { isPlaying } = get();
        if (isPlaying) {
          get().pause();
        } else {
          get().play();
        }
      },

      seekTo: (seconds) => {
        const { ytPlayer, duration } = get();
        if (!ytPlayer || !ytPlayer.seekTo) {
          console.error('YouTube player not ready for seeking');
          return;
        }

        if (duration <= 0) {
          console.error('Video duration not available');
          return;
        }

        try {
          const clampedTime = Math.max(0, Math.min(seconds, duration));
          console.log('Seeking to:', clampedTime);
          ytPlayer.seekTo(clampedTime, true);
          set({ currentTime: clampedTime });
        } catch (e) {
          console.error('Error seeking:', e);
        }
      },

      skipForward: (seconds = 10) => {
        const { currentTime, duration } = get();
        const newTime = Math.min(currentTime + seconds, duration);
        get().seekTo(newTime);
      },

      skipBackward: (seconds = 10) => {
        const { currentTime } = get();
        const newTime = Math.max(currentTime - seconds, 0);
        get().seekTo(newTime);
      },

      toggleMute: () => {
        const { isMuted } = get();
        get().setIsMuted(!isMuted);
      },

      minimize: () => {
        const { mode } = get();
        if (mode === 'full' || mode === 'theater') {
          set({ mode: 'mini' });
        }
      },

      maximize: () => {
        const { mode } = get();
        if (mode === 'mini') {
          set({ mode: 'full' });
        }
      },

      close: () => {
        const { ytPlayer } = get();
        if (ytPlayer && ytPlayer.stopVideo) {
          ytPlayer.stopVideo();
        }
        set({
          mode: 'hidden',
          currentVideo: null,
          isPlaying: false,
          currentTime: 0,
          ytPlayer: null,
        });
      },

      reset: () => set(initialState),
    }),
    {
      name: 'player-storage',
      partialize: (state) => ({
        mode: state.mode,
        currentVideo: state.currentVideo,
        volume: state.volume,
        isMuted: state.isMuted,
        watchHistory: state.watchHistory,
        resumePositions: state.resumePositions,
      }),
    }
  )
);
