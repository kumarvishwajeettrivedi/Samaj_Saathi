import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PlayerControls } from './PlayerControls';
import { usePlayerStore } from '@/features/player/store/playerStore';
import { getNextVideo } from '@/lib/api/mockData';
import { Video } from '@/types/video.types';
import { ROUTES } from '@/constants/routes';
import { isMobileDevice } from '@/lib/utils/deviceDetection';

interface VideoPlayerCoreProps {
  video: Video;
}

// Constants for video position management
const RESUME_MIN_POSITION = 5; // Don't resume if less than 5 seconds
const RESUME_END_BUFFER = 10; // Don't resume if within 10 seconds of end

// Extract YouTube video ID from URL
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/)([^&\?\/]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
};

export const VideoPlayerCore = ({ video }: VideoPlayerCoreProps) => {
  const navigate = useNavigate();
  const iframeContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<number>();
  const progressPollRef = useRef<number>();
  const currentVideoIdRef = useRef<string | null>(null);
  const autoPlayCountdownRef = useRef<number>();
  const isInitializingRef = useRef(false); // Per-component flag (not global!)
  const savePositionIntervalRef = useRef<number>();

  const [isReady, setIsReady] = useState(false);
  const [showAutoPlayOverlay, setShowAutoPlayOverlay] = useState(false);
  const [autoPlayCountdown, setAutoPlayCountdown] = useState(2);
  const [nextVideo, setNextVideo] = useState<Video | null>(null);
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [resumeTime, setResumeTime] = useState('');
  const [showUnmuteHint, setShowUnmuteHint] = useState(false);

  const {
    ytPlayer,
    setYtPlayer,
    isPlaying,
    setIsPlaying,
    isMuted,
    setCurrentTime,
    setDuration,
    setBufferedFraction,
    showControls,
    setShowControls,
    setCurrentVideo,
    updateWatchHistory,
    saveResumePosition,
    getResumePosition,
    clearResumePosition,
    mode,
  } = usePlayerStore();

  // Get setIsMuted only when needed (in PlayerControls for user actions)
  // Don't use it here to avoid syncing bugs

  // Extract YouTube video ID
  const youtubeId = extractYouTubeId(video.mediaUrl);

  // Load YouTube IFrame API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // Initialize YouTube Player
  useEffect(() => {
    if (!youtubeId || !iframeContainerRef.current) return;

    // Check if currently initializing
    if (isInitializingRef.current) {
      return;
    }

    // Check if we need to switch videos
    const needsNewPlayer = !ytPlayer || currentVideoIdRef.current !== youtubeId;

    if (!needsNewPlayer) {
      // Same video, verify player is still working
      try {
        const playerState = ytPlayer.getPlayerState?.();
        if (typeof playerState === 'number') {
          // Player is working
          setIsReady(true);
          return;
        }
      } catch (e) {
        // Player broken, create new one
      }
    }

    // Clean up old player if exists
    if (ytPlayer) {
      try {
        ytPlayer.destroy();
      } catch (e) {
        // Ignore cleanup errors
      }
      setYtPlayer(null);
      setIsReady(false);
    }

    // Mark as initializing
    isInitializingRef.current = true;
    currentVideoIdRef.current = youtubeId;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player || !iframeContainerRef.current) return;

      // Clear container
      iframeContainerRef.current.innerHTML = '';

      // Create new iframe element
      const iframe = document.createElement('div');
      iframe.id = `youtube-player-${youtubeId}`;
      iframeContainerRef.current.appendChild(iframe);

      try {
        // ⭐ Detect mobile for different autoplay behavior
        const isMobile = isMobileDevice();

        new window.YT.Player(iframe, {
          videoId: youtubeId,
          width: '100%',
          height: '100%',
          playerVars: {
            // ⭐ Autoplay on both mobile and desktop (muted, as required by browsers)
            autoplay: 1,
            mute: 1,
            controls: 0,
            enablejsapi: 1,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            disablekb: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              isInitializingRef.current = false;
              setYtPlayer(event.target);
              setIsReady(true);

              const dur = event.target.getDuration();
              setDuration(dur);

              // ⭐ Restore user's mute preference from store
              // CRITICAL: Don't sync immediately after - trust the command worked!
              const storedMuteState = isMuted;
              if (storedMuteState) {
                event.target.mute();
                // Store already has correct value (true)
              } else {
                event.target.unMute();
                // Store already has correct value (false)
                // Don't check isMuted() immediately - unMute() is async!
              }

              // Check for resume position
              const savedPosition = getResumePosition(video.slug);
              if (savedPosition > RESUME_MIN_POSITION && savedPosition < dur - RESUME_END_BUFFER) {
                event.target.seekTo(savedPosition, true);

                // ⭐ In mini mode, respect current isPlaying state from store
                // Otherwise, auto-play (mobile and desktop)
                const currentMode = usePlayerStore.getState().mode;
                const currentIsPlaying = usePlayerStore.getState().isPlaying;

                if (currentMode === 'mini') {
                  // Mini player: sync with stored state
                  if (currentIsPlaying) {
                    event.target.playVideo();
                  } else {
                    event.target.pauseVideo();
                  }
                } else {
                  // Full player: auto-play on both mobile and desktop
                  event.target.playVideo();
                  setIsPlaying(true);
                }

                const mins = Math.floor(savedPosition / 60);
                const secs = Math.floor(savedPosition % 60);
                setResumeTime(`${mins}:${secs.toString().padStart(2, '0')}`);
                setShowResumeToast(true);
                setTimeout(() => setShowResumeToast(false), 3000);
              } else {
                // ⭐ In mini mode, respect current isPlaying state from store
                // Otherwise, auto-play on both mobile and desktop
                const currentMode = usePlayerStore.getState().mode;
                const currentIsPlaying = usePlayerStore.getState().isPlaying;

                if (currentMode === 'mini') {
                  // Mini player: sync with stored state
                  if (currentIsPlaying) {
                    event.target.playVideo();
                  } else {
                    event.target.pauseVideo();
                  }
                } else {
                  // Full player: auto-play on both mobile and desktop
                  event.target.playVideo();
                  setIsPlaying(true);
                }
              }

              // ⭐ Show unmute hint on both mobile and desktop when video auto-plays muted
              if (isMuted) {
                setTimeout(() => {
                  setShowUnmuteHint(true);
                  setTimeout(() => setShowUnmuteHint(false), 4000);
                }, 2000);
              }
            },
            onStateChange: (event: any) => {
              if (event.data === 1) {
                // Playing
                setIsPlaying(true);
                // ⭐ Don't sync mute state here - causes re-muting!
                // Only sync when user explicitly changes via controls (in PlayerControls.tsx)
              } else if (event.data === 2) {
                // Paused
                setIsPlaying(false);
              } else if (event.data === 0) {
                // Ended
                setIsPlaying(false);
                handleVideoEnd();
              }
            },
            onError: (event: any) => {
              console.error('YouTube player error:', event.data);
              isInitializingRef.current = false;
            },
          },
        });
      } catch (e) {
        console.error('Error creating YouTube player:', e);
        isInitializingRef.current = false;
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    }

    // PROPER CLEANUP
    return () => {
      isInitializingRef.current = false;

      // Only destroy player if we're unmounting AND it's for this video
      if (currentVideoIdRef.current === youtubeId && ytPlayer) {
        try {
          ytPlayer.destroy();
          setYtPlayer(null);
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    };
  }, [youtubeId, ytPlayer, setYtPlayer, setIsReady, setIsPlaying, setDuration, video.slug, getResumePosition]);

  // Poll player progress
  useEffect(() => {
    if (!ytPlayer || !isReady) return;

    progressPollRef.current = window.setInterval(() => {
      try {
        if (ytPlayer.getCurrentTime && ytPlayer.getDuration) {
          const current = ytPlayer.getCurrentTime();
          const dur = ytPlayer.getDuration();
          const buffered = ytPlayer.getVideoLoadedFraction();

          setCurrentTime(current);
          if (dur) setDuration(dur);
          setBufferedFraction(buffered);

          // Update watch history every poll (will be throttled in store)
          if (dur > 0) {
            const percentage = (current / dur) * 100;
            updateWatchHistory(video.slug, percentage);
          }
        }
      } catch (e) {
        // Player not ready
      }
    }, 250);

    return () => {
      if (progressPollRef.current) {
        clearInterval(progressPollRef.current);
      }
    };
  }, [ytPlayer, isReady, setCurrentTime, setDuration, setBufferedFraction, video.slug, updateWatchHistory]);

  // Save resume position every 2 seconds
  useEffect(() => {
    if (!ytPlayer || !isReady) return;

    savePositionIntervalRef.current = window.setInterval(() => {
      try {
        if (ytPlayer.getCurrentTime && ytPlayer.getDuration) {
          const current = ytPlayer.getCurrentTime();
          const dur = ytPlayer.getDuration();

          // Save position if video has been playing and not near the end
          if (current > RESUME_MIN_POSITION && current < dur - RESUME_END_BUFFER) {
            saveResumePosition(video.slug, current);
          }
        }
      } catch (e) {
        // Ignore
      }
    }, 2000);

    return () => {
      if (savePositionIntervalRef.current) {
        clearInterval(savePositionIntervalRef.current);
      }
    };
  }, [ytPlayer, isReady, video.slug, saveResumePosition]);

  // Auto-hide controls
  useEffect(() => {
    const resetControlsTimeout = () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }

      setShowControls(true);

      if (isPlaying) {
        controlsTimeoutRef.current = window.setTimeout(() => {
          setShowControls(false);
        }, 3000);
      }
    };

    resetControlsTimeout();

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, setShowControls]);

  // Handle video end
  const handleVideoEnd = useCallback(() => {
    setIsPlaying(false);

    // Clear resume position when video ends
    clearResumePosition(video.slug);

    // Clear any existing countdown
    if (autoPlayCountdownRef.current) {
      clearInterval(autoPlayCountdownRef.current);
      autoPlayCountdownRef.current = undefined;
    }

    // Get next video
    const next = getNextVideo(video.slug);
    if (next) {
      setNextVideo(next);
      setShowAutoPlayOverlay(true);
      setAutoPlayCountdown(2);

      // Start countdown
      autoPlayCountdownRef.current = window.setInterval(() => {
        setAutoPlayCountdown((prev) => {
          if (prev <= 1) {
            if (autoPlayCountdownRef.current) {
              clearInterval(autoPlayCountdownRef.current);
              autoPlayCountdownRef.current = undefined;
            }
            // Play next video
            setCurrentVideo(next);
            navigate(ROUTES.getPlayerRoute(next.slug));
            setShowAutoPlayOverlay(false);
            return 2;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [video.slug, setIsPlaying, setCurrentVideo, navigate, clearResumePosition]);

  const handleCancelAutoPlay = () => {
    // Clear countdown interval
    if (autoPlayCountdownRef.current) {
      clearInterval(autoPlayCountdownRef.current);
      autoPlayCountdownRef.current = undefined;
    }
    setShowAutoPlayOverlay(false);
    setAutoPlayCountdown(2);
  };

  const handlePlayNow = () => {
    if (nextVideo) {
      setCurrentVideo(nextVideo);
      navigate(ROUTES.getPlayerRoute(nextVideo.slug));
      setShowAutoPlayOverlay(false);
    }
  };

  const handleTap = () => {
    setShowControls(!showControls);
  };

  // Cleanup countdown on unmount
  useEffect(() => {
    return () => {
      if (autoPlayCountdownRef.current) {
        clearInterval(autoPlayCountdownRef.current);
        autoPlayCountdownRef.current = undefined;
      }
    };
  }, []);

  // Keyboard shortcuts like YouTube
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const { togglePlay, skipForward, skipBackward, toggleMute, minimize, toggleTheaterMode } = usePlayerStore.getState();

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'j':
          e.preventDefault();
          skipBackward(10);
          break;
        case 'l':
          e.preventDefault();
          skipForward(10);
          break;
        case 'arrowleft':
          e.preventDefault();
          skipBackward(5);
          break;
        case 'arrowright':
          e.preventDefault();
          skipForward(5);
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'i':
          e.preventDefault();
          minimize();
          break;
        case 't':
          e.preventDefault();
          toggleTheaterMode();
          break;
        case 'f':
          e.preventDefault();
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else {
            document.documentElement.requestFullscreen();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (!youtubeId) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-black">
        <p className="text-white">Invalid video URL</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full bg-black"
      onClick={handleTap}
    >
      {/* YouTube iframe container */}
      <div
        ref={iframeContainerRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: showControls ? 'none' : 'auto' }}
      />

      {/* Loading overlay */}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-[#ff0000] border-t-transparent rounded-full animate-spin" />
            <p className="text-white text-sm">Loading video...</p>
          </div>
        </div>
      )}

      {/* Resume toast */}
      <AnimatePresence>
        {showResumeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/90 text-white px-4 py-2 rounded-lg shadow-lg z-50"
          >
            Resuming from {resumeTime}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unmute hint for mobile */}
      <AnimatePresence>
        {showUnmuteHint && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 bg-yellow-500/95 text-black px-4 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2"
            onClick={(e) => {
              e.stopPropagation();
              if (ytPlayer && ytPlayer.unMute) {
                ytPlayer.unMute();
                setShowUnmuteHint(false);
              }
            }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Tap to unmute</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto-play next overlay */}
      <AnimatePresence>
        {showAutoPlayOverlay && nextVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/85 flex items-center justify-center z-40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center gap-6 max-w-sm px-6">
              <h3 className="text-white text-xl font-semibold">Up Next</h3>

              {/* Next video thumbnail */}
              <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                <img
                  src={nextVideo.thumbnailUrl}
                  alt={nextVideo.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <h4 className="text-white text-base font-medium text-center line-clamp-2">
                {nextVideo.title}
              </h4>

              {/* Circular countdown */}
              <div className="relative w-24 h-24">
                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    fill="none"
                    stroke="#ff0000"
                    strokeWidth="4"
                    strokeDasharray={276}
                    strokeDashoffset={(autoPlayCountdown / 5) * 276}
                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-3xl font-bold">{autoPlayCountdown}</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 w-full">
                <button
                  onClick={handleCancelAutoPlay}
                  className="flex-1 px-6 py-3 bg-transparent border-2 border-white/30 hover:border-white/50 rounded-full text-white font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePlayNow}
                  className="flex-1 px-6 py-3 bg-white hover:bg-gray-200 rounded-full text-black font-medium transition-colors"
                >
                  Play Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom controls - hide in mini mode */}
      {isReady && ytPlayer && mode !== 'mini' && (
        <PlayerControls
          video={video}
          player={ytPlayer}
          visible={showControls}
        />
      )}
    </div>
  );
};
