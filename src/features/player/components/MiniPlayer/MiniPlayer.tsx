import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../store/playerStore';
import { VideoPlayerCore } from '../VideoPlayer/VideoPlayerCore';
import { HTML5VideoPlayer } from '../VideoPlayer/HTML5VideoPlayer';
import { ROUTES } from '@/constants/routes';

export const MiniPlayer = () => {
  const navigate = useNavigate();
  const {
    currentVideo,
    isPlaying,
    togglePlay,
    setMode,
    currentTime,
    duration,
  } = usePlayerStore();

  if (!currentVideo) return null;

  const handleExpand = () => {
    setMode('full');
    navigate(ROUTES.getPlayerRoute(currentVideo.slug));
  };

  const handleClose = () => {
    setMode('hidden');
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // ⭐ Determine which player to use
  const isYouTube = currentVideo.mediaType === 'YOUTUBE';
  const PlayerComponent = isYouTube ? VideoPlayerCore : HTML5VideoPlayer;

  return (
    <motion.div
      initial={{ x: 400, y: 100, opacity: 0, scale: 0.8 }}
      animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      exit={{ x: 400, y: 100, opacity: 0, scale: 0.8 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
        mass: 0.8
      }}
      onClick={handleExpand}
      className="fixed bottom-20 right-4 z-50 cursor-pointer group w-[240px] md:w-[320px]"
      style={{
        // ⭐ GPU acceleration for smooth animation
        willChange: 'transform, opacity',
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
      }}
    >
      {/* Video preview container */}
      <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-2xl border border-[#272727]">
        {/* Aspect ratio container */}
        <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
          {/* ⭐ Actual video element - continues playing */}
          <div className="absolute inset-0 pointer-events-none mini-player-video">
            <PlayerComponent video={currentVideo} />
          </div>

          {/* Overlay with controls */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            {/* Title at bottom */}
            <div className="absolute bottom-0 left-0 right-0 p-3 pointer-events-auto">
              <h3 className="text-white text-sm font-medium line-clamp-1 mb-1">
                {currentVideo.title}
              </h3>
              <p className="text-gray-300 text-xs truncate">
                {currentVideo.category.name}
              </p>
            </div>
          </div>

          {/* Controls overlay - always visible */}
          <div className="absolute top-2 right-2 flex items-center gap-1 pointer-events-auto">
            {/* Play/Pause */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              className="w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 flex items-center justify-center transition-colors"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Close */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClose();
              }}
              className="w-8 h-8 rounded-full bg-black/70 hover:bg-black/90 flex items-center justify-center transition-colors"
              aria-label="Close mini player"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Progress bar at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <motion.div
              className="h-full bg-[#ff0000]"
              style={{
                width: `${progress}%`,
                willChange: 'width',
                transform: 'translateZ(0)',
              }}
              transition={{
                duration: 0.15,
                ease: 'linear'
              }}
            />
          </div>
        </div>
      </div>

      {/* Expand hint */}
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        Click to expand
      </div>
    </motion.div>
  );
};
