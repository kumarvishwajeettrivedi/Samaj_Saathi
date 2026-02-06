import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerState {
  isReady: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playerInstance: any | null;
}

export const useYouTubePlayer = (videoId: string, containerRef: React.RefObject<HTMLDivElement>) => {
  const [state, setState] = useState<YouTubePlayerState>({
    isReady: false,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playerInstance: null,
  });

  const intervalRef = useRef<number>();

  useEffect(() => {
    // Load YouTube IFrame API
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (!containerRef.current || !window.YT) return;

      const player = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          enablejsapi: 1,
        },
        events: {
          onReady: (event: any) => {
            setState(prev => ({
              ...prev,
              isReady: true,
              playerInstance: event.target,
              duration: event.target.getDuration(),
            }));
          },
          onStateChange: (event: any) => {
            const isPlaying = event.data === window.YT.PlayerState.PLAYING;
            setState(prev => ({
              ...prev,
              isPlaying,
            }));

            if (isPlaying) {
              startTimeTracking(event.target);
            } else {
              stopTimeTracking();
            }
          },
        },
      });

      setState(prev => ({ ...prev, playerInstance: player }));
    };

    const startTimeTracking = (player: any) => {
      stopTimeTracking();
      intervalRef.current = window.setInterval(() => {
        if (player && player.getCurrentTime) {
          setState(prev => ({
            ...prev,
            currentTime: player.getCurrentTime(),
          }));
        }
      }, 100);
    };

    const stopTimeTracking = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      stopTimeTracking();
      if (state.playerInstance && state.playerInstance.destroy) {
        state.playerInstance.destroy();
      }
    };
  }, [videoId, containerRef]);

  const play = () => {
    if (state.playerInstance && state.playerInstance.playVideo) {
      state.playerInstance.playVideo();
    }
  };

  const pause = () => {
    if (state.playerInstance && state.playerInstance.pauseVideo) {
      state.playerInstance.pauseVideo();
    }
  };

  const seekTo = (seconds: number) => {
    if (state.playerInstance && state.playerInstance.seekTo) {
      state.playerInstance.seekTo(seconds, true);
      setState(prev => ({ ...prev, currentTime: seconds }));
    }
  };

  const skipForward = (seconds: number = 10) => {
    const newTime = Math.min(state.currentTime + seconds, state.duration);
    seekTo(newTime);
  };

  const skipBackward = (seconds: number = 10) => {
    const newTime = Math.max(state.currentTime - seconds, 0);
    seekTo(newTime);
  };

  return {
    ...state,
    play,
    pause,
    seekTo,
    skipForward,
    skipBackward,
  };
};
