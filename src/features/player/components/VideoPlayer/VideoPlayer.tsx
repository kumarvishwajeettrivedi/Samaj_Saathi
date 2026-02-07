import { useRef } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { Video } from '@/types/video.types';
import { VideoPlayerCore } from './VideoPlayerCore';
import { HTML5VideoPlayer } from './HTML5VideoPlayer';
import { usePlayerStore } from '../../store/playerStore';

interface VideoPlayerProps {
  video: Video;
}

export const VideoPlayer = ({ video }: VideoPlayerProps) => {
  const { mode, setMode } = usePlayerStore();
  const containerRef = useRef<HTMLDivElement>(null);

  // ⭐ Determine which player to use
  const isYouTube = video.mediaType === 'YOUTUBE';
  const PlayerComponent = isYouTube ? VideoPlayerCore : HTML5VideoPlayer;

  // Motion values for smooth drag animation
  const y = useMotionValue(0);
  const scale = useTransform(y, [0, 400], [1, 0.2]);
  const borderRadius = useTransform(y, [0, 400], [0, 16]);

  const handleDragEnd = (_event: any, info: PanInfo) => {
    const { offset, velocity } = info;

    const threshold = 150; // px
    const velocityThreshold = 500; // px/s

    const shouldMinimize =
      offset.y > threshold || velocity.y > velocityThreshold;

    if (shouldMinimize && mode === 'full') {
      setMode('mini');
      // Re-enable scroll after minimizing
      if (typeof window !== 'undefined') {
        document.body.style.overflow = '';
        document.body.style.touchAction = '';
      }
    } else {
      // Snap back to original position
      y.set(0);
      // Re-enable scroll when snapping back
      if (typeof window !== 'undefined') {
        document.body.style.overflow = '';
        document.body.style.touchAction = '';
      }
    }
  };

  // Only enable drag in full mode and on mobile/tablet
  const isDraggable = mode === 'full';

  if (!isDraggable) {
    return (
      <div className="relative w-full h-full bg-black">
        <PlayerComponent video={video} />
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      onDragStart={() => {
        // Prevent body scroll during drag on mobile
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          document.body.style.overflow = 'hidden';
          document.body.style.touchAction = 'none';
        }
      }}
      onDrag={() => {
        // Keep body scroll disabled while dragging
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          document.body.style.overflow = 'hidden';
          document.body.style.touchAction = 'none';
        }
      }}
      onDragTransitionEnd={() => {
        // Re-enable body scroll after drag animation completes
        if (typeof window !== 'undefined') {
          document.body.style.overflow = '';
          document.body.style.touchAction = '';
        }
      }}
      style={{
        y,
        scale,
        borderRadius,
        // Ensure drag takes precedence over scroll
        touchAction: 'none',
      }}
      className="relative w-full h-full bg-black"
    >
      <PlayerComponent video={video} />

      {/* Drag hint indicator */}
      <div className="md:hidden absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-white/30 rounded-full pointer-events-none" />
    </motion.div>
  );
};

export default VideoPlayer;
