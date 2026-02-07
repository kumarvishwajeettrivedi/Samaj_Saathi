import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Video } from '@/types/video.types';
import { formatDuration } from '@/lib/utils/video-utils';

interface VirtualRelatedListProps {
  videos: Video[];
  onVideoClick: (video: Video) => void;
}

export const VirtualRelatedList = ({ videos, onVideoClick }: VirtualRelatedListProps) => {
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: videos.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100, // Estimated item height
    overscan: 5, // Render 5 items above and below viewport
  });

  return (
    <div
      ref={parentRef}
      className="overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-hide smooth-scroll"
      style={{
        // ⭐ Hardware acceleration for smooth scrolling
        WebkitOverflowScrolling: 'touch',
        transform: 'translateZ(0)',
      }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualItem) => {
          const video = videos[virtualItem.index];
          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={rowVirtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <motion.div
                onClick={() => onVideoClick(video)}
                className="flex gap-2 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors group"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                {/* Thumbnail */}
                <div className="relative flex-shrink-0 w-40 aspect-video rounded-lg overflow-hidden bg-[#1a1a1a]">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                    loading="lazy"
                    style={{
                      // ⭐ GPU acceleration for image scale
                      willChange: 'transform',
                      backfaceVisibility: 'hidden',
                    }}
                  />
                  {video.duration && (
                    <div className="absolute bottom-1 right-1 bg-black/90 text-white text-xs font-semibold px-1.5 py-0.5 rounded">
                      {formatDuration(video.duration)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-white line-clamp-1 mb-1">
                    {video.title}
                  </h4>
                  {video.views && (
                    <span className="text-xs text-gray-400">{video.views}</span>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
