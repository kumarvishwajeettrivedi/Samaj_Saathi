import { memo, useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Video } from '@/types/video.types';
import { LazyImage } from '@/components/ui/LazyImage';
import { Badge } from '@/components/ui/Badge';
import { formatDuration } from '@/lib/utils/video-utils';
import { ROUTES } from '@/constants/routes';
import { scaleVariants } from '@/constants/animation-variants';
import { cn } from '@/lib/utils/cn';
import { usePlayerStore } from '@/features/player/store/playerStore';
import { useIsSlowNetwork } from '@/hooks/useNetworkSpeed';

interface VideoCardProps {
  video: Video;
  className?: string;
}

// Format seconds to mm:ss
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Extract YouTube video ID from various URL formats
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/)([^&\?\/]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
};

// Global ref to track currently playing preview (only one at a time)
let currentPlayingCard: string | null = null;
const stopCallbacks: Map<string, () => void> = new Map();

export const VideoCard = memo(({ video, className }: VideoCardProps) => {
  const navigate = useNavigate();
  const watchHistory = usePlayerStore((state) => state.watchHistory);
  const watchedPercentage = watchHistory[video.slug]?.watchedPercentage || 0;
  const isSlowNetwork = useIsSlowNetwork();

  const [isHovering, setIsHovering] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [preloadIframe, setPreloadIframe] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isNearProgressBar, setIsNearProgressBar] = useState(false);
  const [showScrubDot, setShowScrubDot] = useState(false);
  const [tooltipTime, setTooltipTime] = useState('0:00');
  const [tooltipX, setTooltipX] = useState(0);

  const hoverTimeoutRef = useRef<number>();
  const progressIntervalRef = useRef<number>();
  const playerRef = useRef<any>(null);
  const iframeContainerRef = useRef<HTMLDivElement>(null);
  const thumbnailRef = useRef<HTMLDivElement>(null);
  const cardId = useRef(`video-${video.slug}`);
  const rafIdRef = useRef<number>();
  const dotHideTimeoutRef = useRef<number>();
  const tooltipHideTimeoutRef = useRef<number>();
  const lastSeekTimeRef = useRef<number>(0);
  const isScrubbingRef = useRef(false);

  const handleClick = () => {
    navigate(ROUTES.getPlayerRoute(video.slug));
  };

  const stopPreview = useCallback(() => {
    // Cancel all timers
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }
    if (dotHideTimeoutRef.current) {
      clearTimeout(dotHideTimeoutRef.current);
    }
    if (tooltipHideTimeoutRef.current) {
      clearTimeout(tooltipHideTimeoutRef.current);
    }

    // Destroy YouTube player
    if (playerRef.current && playerRef.current.destroy) {
      try {
        playerRef.current.destroy();
      } catch (e) {
        console.error('Error destroying player:', e);
      }
    }
    playerRef.current = null;

    // Reset state
    setShowPreview(false);
    setPreloadIframe(false);
    setShowTimeline(false);
    setProgress(0);
    setShowScrubDot(false);
    setIsNearProgressBar(false);
    isScrubbingRef.current = false;

    // Clear global tracking
    if (currentPlayingCard === cardId.current) {
      currentPlayingCard = null;
    }
  }, []);

  // Register stop callback
  useEffect(() => {
    stopCallbacks.set(cardId.current, stopPreview);
    return () => {
      stopCallbacks.delete(cardId.current);
      stopPreview();
    };
  }, [stopPreview]);

  const handleMouseEnter = () => {
    // Check if device supports hover (not touch device)
    if (!window.matchMedia('(hover: hover)').matches) {
      return;
    }

    // Disable expensive hover previews on slow networks
    if (isSlowNetwork) {
      setIsHovering(true);
      setShowTimeline(true);
      // Don't preload iframe or show preview on slow networks
      return;
    }

    setIsHovering(true);
    setShowTimeline(true);

    // Stop any other playing preview
    if (currentPlayingCard && currentPlayingCard !== cardId.current) {
      const stopCallback = stopCallbacks.get(currentPlayingCard);
      if (stopCallback) stopCallback();
    }

    // Start preloading iframe immediately (hidden)
    setPreloadIframe(true);

    // Show preview after 1 second (faster than YouTube for better UX)
    hoverTimeoutRef.current = window.setTimeout(() => {
      currentPlayingCard = cardId.current;
      setShowPreview(true);

      // Poll player progress every 250ms
      progressIntervalRef.current = window.setInterval(() => {
        if (playerRef.current && playerRef.current.getCurrentTime && playerRef.current.getDuration && !isScrubbingRef.current) {
          try {
            const currentTime = playerRef.current.getCurrentTime();
            const duration = playerRef.current.getDuration();
            if (duration > 0) {
              const percentage = (currentTime / duration) * 100;
              setProgress(percentage);
            }
          } catch (e) {
            // Player not ready yet
          }
        }
      }, 250);
    }, 1000);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    stopPreview();
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!thumbnailRef.current) return;

    const rect = thumbnailRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const percentage = Math.max(0, Math.min(1, mouseX / rect.width));

    // Check if mouse is near progress bar (within 20px of bottom)
    const distanceFromBottom = rect.height - mouseY;
    setIsNearProgressBar(distanceFromBottom <= 20);

    if (!showPreview || !playerRef.current) return;

    isScrubbingRef.current = true;

    // Cancel previous animation frame
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }

    // Use requestAnimationFrame for smooth 60fps updates
    rafIdRef.current = requestAnimationFrame(() => {
      try {
        // Get video duration
        const duration = playerRef.current?.getDuration?.() || 0;
        if (duration === 0) return;

        const seekTime = percentage * duration;

        // Throttle seekTo calls (max 4-5 per second)
        const now = Date.now();
        if (now - lastSeekTimeRef.current > 200) {
          if (playerRef.current?.seekTo) {
            playerRef.current.seekTo(seekTime, true);
            lastSeekTimeRef.current = now;
          }
        }

        // Update progress bar immediately (no transition)
        setProgress(percentage * 100);

        // Show scrub dot and tooltip
        setShowScrubDot(true);
        setTooltipX(mouseX);
        setTooltipTime(formatTime(seekTime));

        // Clear and reset hide timers
        if (dotHideTimeoutRef.current) {
          clearTimeout(dotHideTimeoutRef.current);
        }
        if (tooltipHideTimeoutRef.current) {
          clearTimeout(tooltipHideTimeoutRef.current);
        }

        // Hide dot 1 second after mouse stops moving
        dotHideTimeoutRef.current = window.setTimeout(() => {
          setShowScrubDot(false);
          isScrubbingRef.current = false;
        }, 1000);

        // Hide tooltip 500ms after mouse stops moving
        tooltipHideTimeoutRef.current = window.setTimeout(() => {
          setTooltipTime('');
        }, 500);
      } catch (e) {
        // Player not ready
      }
    });
  }, [showPreview]);

  // Preload iframe immediately on hover (but keep hidden until showPreview)
  useEffect(() => {
    if (!preloadIframe || !iframeContainerRef.current) {
      return;
    }

    // Extract YouTube video ID from mediaUrl
    const youtubeId = extractYouTubeId(video.mediaUrl);

    if (!youtubeId) {
      console.error('Could not extract YouTube ID from:', video.mediaUrl);
      return;
    }

    // Create simple iframe with optimized autoplay parameters
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&showinfo=0&loop=1&playlist=${youtubeId}&playsinline=1&start=0&enablejsapi=1`;
    iframe.allow = 'autoplay; encrypted-media';
    iframe.loading = 'eager'; // Load immediately
    iframe.style.position = 'absolute';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.style.pointerEvents = 'none';

    iframeContainerRef.current.appendChild(iframe);

    // Load YT API for scrubbing
    const loadYTAPI = () => {
      if (window.YT) return;

      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    };

    // Initialize YT.Player for scrubbing after delay
    setTimeout(() => {
      loadYTAPI();

      setTimeout(() => {
        if (window.YT && window.YT.Player) {
          try {
            playerRef.current = new window.YT.Player(iframe, {
              events: {
                onReady: () => {
                  // Player ready for scrubbing
                },
              },
            });
          } catch (e) {
            // Ignore errors
          }
        }
      }, 1500);
    }, 500);

    return () => {
      if (playerRef.current && playerRef.current.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // Ignore
        }
      }
      playerRef.current = null;

      if (iframeContainerRef.current) {
        iframeContainerRef.current.innerHTML = '';
      }
    };
  }, [preloadIframe, video.mediaUrl]);

  return (
    <motion.div
      variants={scaleVariants}
      initial="hidden"
      animate="visible"
      whileTap={{ scale: 0.95 }}
      className={cn('cursor-pointer', className)}
      onClick={handleClick}
      style={{
        transition: 'transform 200ms ease-out',
        transform: isHovering ? 'scale(1.02)' : 'scale(1)',
      }}
    >
      {/* Thumbnail Container */}
      <div
        ref={thumbnailRef}
        className="relative aspect-video rounded-lg overflow-hidden bg-gray-800 mb-2"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        {/* Static thumbnail - z-index 0 */}
        <LazyImage
          src={video.thumbnailUrl}
          alt={video.title}
          width={400}
          height={225}
          className="w-full h-full object-cover"
          style={{
            position: 'relative',
            zIndex: 0,
            transition: 'opacity 200ms ease-out',
            opacity: showPreview ? 0 : 1,
          }}
        />

        {/* YouTube preview iframe container - z-index 1 */}
        {preloadIframe && (
          <div
            ref={iframeContainerRef}
            className="absolute inset-0"
            style={{
              zIndex: 1,
              opacity: showPreview ? 1 : 0,
              transition: 'opacity 200ms ease-in',
            }}
          />
        )}

        {/* Muted icon - z-index 2 */}
        {showPreview && (
          <div
            className="absolute top-2 right-2 bg-black/70 text-white rounded-sm p-1"
            style={{ zIndex: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        )}

        {/* Duration badge - z-index 2 */}
        {video.duration && (
          <div
            className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-semibold px-2 py-1 rounded"
            style={{
              zIndex: 2,
              transition: 'opacity 200ms ease-in-out',
              opacity: showTimeline ? 0 : 1,
            }}
          >
            {formatDuration(video.duration)}
          </div>
        )}

        {/* Watch history progress bar - z-index 1 (always visible when not hovering) */}
        {watchedPercentage > 0 && !showTimeline && (
          <div
            className="absolute bottom-0 left-0 right-0 bg-white/20"
            style={{
              zIndex: 1,
              height: '3px',
            }}
          >
            <div
              className="h-full bg-[#ff0000]"
              style={{
                width: `${watchedPercentage}%`,
                transition: 'width 300ms ease-out',
              }}
            />
          </div>
        )}

        {/* Timeline progress bar - z-index 2 */}
        {showTimeline && (
          <div
            className="absolute bottom-0 left-0 right-0 bg-white/30"
            style={{
              zIndex: 2,
              height: isNearProgressBar ? '5px' : '3px',
              transition: 'opacity 200ms ease-in-out, height 150ms ease-in-out',
              opacity: showTimeline ? 1 : 0,
            }}
          >
            <div
              className="h-full bg-[#ff0000]"
              style={{
                width: `${progress}%`,
                transition: isScrubbingRef.current ? 'none' : 'width 100ms linear',
              }}
            />
          </div>
        )}

        {/* Scrub dot - z-index 3 */}
        {showScrubDot && showTimeline && (
          <div
            className="absolute"
            style={{
              zIndex: 3,
              bottom: isNearProgressBar ? '5px' : '3px',
              left: 0,
              transform: `translateX(${tooltipX}px) translateY(50%)`,
              transition: 'bottom 150ms ease-in-out',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                boxShadow: '0 0 4px rgba(0,0,0,0.5)',
              }}
            />
          </div>
        )}

        {/* Timestamp tooltip - z-index 4 */}
        {tooltipTime && showTimeline && (
          <div
            className="absolute"
            style={{
              zIndex: 4,
              bottom: isNearProgressBar ? '32px' : '30px',
              left: 0,
              transform: `translateX(${Math.max(24, Math.min(tooltipX, (thumbnailRef.current?.offsetWidth || 0) - 24))}px) translateX(-50%)`,
              pointerEvents: 'none',
              backgroundColor: '#1a1a1a',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 500,
              padding: '3px 8px',
              borderRadius: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              whiteSpace: 'nowrap',
              transition: 'bottom 150ms ease-in-out, opacity 200ms ease-in-out',
              opacity: 1,
            }}
          >
            {tooltipTime}
          </div>
        )}

        {/* Mouse event capture layer - z-index 5 (transparent, captures all events) */}
        <div
          className="absolute inset-0"
          style={{
            zIndex: 5,
            backgroundColor: 'transparent',
          }}
        />
      </div>

      {/* Video info */}
      <div className="space-y-1">
        <h3 className="font-semibold text-sm line-clamp-2 text-white hover:text-primary-400 transition-colors">
          {video.title}
        </h3>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="primary" className="text-xs flex items-center gap-1.5">
            <img
              src={video.category.iconUrl}
              alt={video.category.name}
              className="w-3.5 h-3.5 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span>{video.category.name}</span>
          </Badge>

          {video.views && (
            <span className="text-xs text-gray-400">{video.views}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
});

VideoCard.displayName = 'VideoCard';
