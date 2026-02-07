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


export const VideoCard = memo(({ video, className }: VideoCardProps) => {
  const navigate = useNavigate();
  const watchHistory = usePlayerStore((state) => state.watchHistory);
  const watchedPercentage = watchHistory[video.slug]?.watchedPercentage || 0;

  const [showTimeline, setShowTimeline] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isNearProgressBar, setIsNearProgressBar] = useState(false);
  const [showScrubDot, setShowScrubDot] = useState(false);
  const [tooltipTime, setTooltipTime] = useState('0:00');
  const [tooltipX, setTooltipX] = useState(0);

  const thumbnailRef = useRef<HTMLDivElement>(null);
  const dotHideTimeoutRef = useRef<number>();
  const tooltipHideTimeoutRef = useRef<number>();

  const handleClick = () => {
    navigate(ROUTES.getPlayerRoute(video.slug));
  };

  const stopTimeline = useCallback(() => {
    // Cancel timers
    if (dotHideTimeoutRef.current) {
      clearTimeout(dotHideTimeoutRef.current);
    }
    if (tooltipHideTimeoutRef.current) {
      clearTimeout(tooltipHideTimeoutRef.current);
    }

    // Reset state
    setShowTimeline(false);
    setProgress(0);
    setShowScrubDot(false);
    setIsNearProgressBar(false);
    setTooltipTime('0:00');
  }, []);

  const handleMouseEnter = () => {
    // Check if device supports hover (not touch device)
    if (!window.matchMedia('(hover: hover)').matches) {
      return;
    }

    setShowTimeline(true);

    // ⭐ DON'T load video preview - causes Error 153 for many videos
    // YouTube doesn't allow reliable embed error detection
    // Just show thumbnail with timeline scrubbing
    // Video will play when user clicks (full player always works)
  };

  const handleMouseLeave = () => {
    stopTimeline();
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!thumbnailRef.current || !showTimeline) return;

    const rect = thumbnailRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const percentage = Math.max(0, Math.min(1, mouseX / rect.width));

    // Check if mouse is near progress bar (within 30px of bottom)
    const distanceFromBottom = rect.height - mouseY;
    const isNear = distanceFromBottom <= 30;
    setIsNearProgressBar(isNear);

    if (!isNear) {
      // Far from progress bar - hide scrub elements
      setShowScrubDot(false);
      setTooltipTime('');
      return;
    }

    // Update progress bar position
    setProgress(percentage * 100);

    // Calculate time based on video duration (use actual duration if available)
    const duration = video.duration || 0;
    const seekTime = percentage * duration;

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
  }, [showTimeline, video.duration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimeline();
    };
  }, [stopTimeline]);

  return (
    <motion.div
      variants={scaleVariants}
      initial="hidden"
      animate="visible"
      whileHover={{
        scale: 1.03,
        transition: {
          duration: 0.2,
          ease: [0.4, 0, 0.2, 1]
        }
      }}
      whileTap={{ scale: 0.97 }}
      className={cn('cursor-pointer', className)}
      onClick={handleClick}
      style={{
        // ⭐ GPU acceleration
        willChange: 'transform',
        backfaceVisibility: 'hidden',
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
        {/* Thumbnail - always visible */}
        <LazyImage
          src={video.thumbnailUrl}
          alt={video.title}
          width={400}
          height={225}
          className="w-full h-full object-cover"
        />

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
              transition: 'height 150ms ease-in-out',
            }}
          >
            <div
              className="h-full bg-[#ff0000]"
              style={{
                width: `${progress}%`,
                transition: 'width 50ms linear',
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
