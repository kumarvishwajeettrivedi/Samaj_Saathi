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

// Global flag to prevent concurrent initialization
let isInitializingPlayer = false;
let globalCurrentVideoId: string | null = null;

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
  const [isReady, setIsReady] = useState(false);
  const [showAutoPlayOverlay, setShowAutoPlayOverlay] = useState(false);
  const [autoPlayCountdown, setAutoPlayCountdown] = useState(5);
  const [nextVideo, setNextVideo] = useState<Video | null>(null);
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [resumeTime, setResumeTime] = useState('');
  const savePositionIntervalRef = useRef<number>();
  const [isMobile] = useState(() => isMobileDevice());
  const [showUnmuteHint, setShowUnmuteHint] = useState(false);

  const {
    ytPlayer,
    setYtPlayer,
    isPlaying,
    setIsPlaying,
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
  } = usePlayerStore();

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

  // Initialize YouTube Player - ONLY ONCE PER VIDEO GLOBALLY
  useEffect(() => {
    if (!youtubeId || !iframeContainerRef.current) return;

    // Check if currently initializing
    if (isInitializingPlayer && globalCurrentVideoId === youtubeId) {
      console.log('Already initializing this video, skipping');
      return;
    }

    // CRITICAL: Check if a player already exists globally in store
    // If player exists and is for the same video, don't create a new one
    if (ytPlayer) {
      try {
        const playerVideoData = ytPlayer.getVideoData?.();
        const playerVideoId = playerVideoData?.video_id;

        if (playerVideoId === youtubeId) {
          // Player already exists for this video, just set ready state
          console.log('Player already exists for this video');
          setIsReady(true);
          return;
        } else {
          // Different video - destroy old player first
          console.log('Video changed, destroying old player');
          ytPlayer.destroy();
          setYtPlayer(null);
          setIsReady(false);
        }
      } catch (e) {
        // Player might be in bad state, destroy it
        console.log('Player in bad state, destroying');
        try {
          ytPlayer.destroy();
        } catch (err) {
          // Ignore
        }
        setYtPlayer(null);
        setIsReady(false);
      }
    }

    // Mark that we're initializing this video
    isInitializingPlayer = true;
    globalCurrentVideoId = youtubeId;
    currentVideoIdRef.current = youtubeId;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player || !iframeContainerRef.current) return;

      // Clear container
      iframeContainerRef.current.innerHTML = '';

      // Create new iframe element
      const iframe = document.createElement('div');
      iframe.id = `youtube-player-${youtubeId}`;
      iframeContainerRef.current.appendChild(iframe);

      console.log('Creating YouTube player for:', youtubeId);

      try {
        new window.YT.Player(iframe, {
          videoId: youtubeId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            mute: isMobile ? 1 : 0, // CRITICAL: Mute on mobile for autoplay to work
            controls: 0,
            enablejsapi: 1,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            disablekb: 1,
            playsinline: 1, // CRITICAL: Allow inline playback on iOS
            origin: window.location.origin, // CRITICAL: Required for mobile
          },
          events: {
            onReady: (event: any) => {
              console.log('YouTube player ready for:', youtubeId);
              isInitializingPlayer = false;
              setYtPlayer(event.target);
              setIsReady(true);

              // Get duration
              const dur = event.target.getDuration();
              setDuration(dur);

              // Check for resume position
              const savedPosition = getResumePosition(video.slug);
              if (savedPosition > 5 && savedPosition < dur - 10) {
                // Resume from saved position
                event.target.seekTo(savedPosition, true);
                event.target.playVideo();
                setIsPlaying(true);

                // Show resume toast
                const mins = Math.floor(savedPosition / 60);
                const secs = Math.floor(savedPosition % 60);
                setResumeTime(`${mins}:${secs.toString().padStart(2, '0')}`);
                setShowResumeToast(true);
                setTimeout(() => setShowResumeToast(false), 3000);
              } else {
                // Play from beginning
                event.target.playVideo();
                setIsPlaying(true);
              }

              // Show unmute hint on mobile after 2 seconds
              if (isMobile && event.target.isMuted()) {
                setTimeout(() => {
                  setShowUnmuteHint(true);
                  setTimeout(() => setShowUnmuteHint(false), 4000);
                }, 2000);
              }
            },
            onStateChange: (event: any) => {
              // YT.PlayerState.PLAYING = 1
              // YT.PlayerState.PAUSED = 2
              // YT.PlayerState.ENDED = 0
              if (event.data === 1) {
                setIsPlaying(true);
              } else if (event.data === 2) {
                setIsPlaying(false);
              } else if (event.data === 0) {
                setIsPlaying(false);
                handleVideoEnd();
              }
            },
            onError: (event: any) => {
              console.error('YouTube player error:', event.data);
              isInitializingPlayer = false;
            },
          },
        });
      } catch (e) {
        console.error('Error creating YouTube player:', e);
        isInitializingPlayer = false;
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      (window as any).onYouTubeIframeAPIReady = initPlayer;
    }

    // No cleanup - player persists across mode changes
    return () => {};
  }, [youtubeId, ytPlayer, setYtPlayer, setIsReady, setIsPlaying, setDuration]);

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
          if (current > 5 && current < dur - 10) {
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
      setAutoPlayCountdown(5);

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
            return 5;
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
    setAutoPlayCountdown(5);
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

      {/* Custom controls */}
      {isReady && ytPlayer && (
        <PlayerControls
          video={video}
          player={ytPlayer}
          visible={showControls}
        />
      )}
    </div>
  );
};
