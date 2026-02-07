import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '../../store/playerStore';
import { ROUTES } from '@/constants/routes';

export const MiniPlayer = () => {
  const navigate = useNavigate();
  const {
    currentVideo,
    isPlaying,
    togglePlay,
    setMode,
  } = usePlayerStore();

  if (!currentVideo) return null;

  const handleExpand = () => {
    setMode('full');
    navigate(ROUTES.getPlayerRoute(currentVideo.slug));
  };

  const handleClose = () => {
    setMode('hidden');
  };

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      transition={{
        type: 'spring',
        stiffness: 350,
        damping: 30,
        mass: 0.8
      }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#0f0f0f] border-t border-[#272727] shadow-2xl"
      style={{
        height: '64px',
        // ⭐ GPU acceleration for smooth animation
        willChange: 'transform, opacity',
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
      }}
    >
      <div className="flex items-center h-full px-3 gap-3">
        {/* Thumbnail */}
        <div
          onClick={handleExpand}
          className="relative flex-shrink-0 w-24 h-12 rounded overflow-hidden bg-[#1a1a1a] cursor-pointer"
        >
          <img
            src={currentVideo.thumbnailUrl}
            alt={currentVideo.title}
            className="w-full h-full object-cover"
          />
          {/* Play indicator overlay */}
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            {isPlaying && (
              <div className="w-4 h-4 bg-white/90 rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-[#ff0000] rounded-full animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div
          onClick={handleExpand}
          className="flex-1 min-w-0 cursor-pointer"
        >
          <h3 className="text-white text-sm font-medium truncate">
            {currentVideo.title}
          </h3>
          <p className="text-gray-400 text-xs truncate">
            {currentVideo.category.name}
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Close */}
          <button
            onClick={handleClose}
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
            aria-label="Close mini player"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mini progress bar */}
      <MiniProgressBar />
    </motion.div>
  );
};

const MiniProgressBar = () => {
  const { currentTime, duration } = usePlayerStore();
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10">
      <motion.div
        className="h-full bg-[#ff0000]"
        style={{
          width: `${progress}%`,
          // ⭐ Smooth progress animation
          willChange: 'width',
          transform: 'translateZ(0)',
        }}
        transition={{
          duration: 0.15,
          ease: 'linear'
        }}
      />
    </div>
  );
};
