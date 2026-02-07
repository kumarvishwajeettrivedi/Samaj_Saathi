import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Video } from '@/types/video.types';
import { VideoCard } from './VideoCard';

interface VirtualVideoGridProps {
  videos: Video[];
}

export const VirtualVideoGrid = ({ videos }: VirtualVideoGridProps) => {
  const parentRef = useRef<HTMLDivElement>(null);

  // Calculate columns based on screen width
  const getColumns = () => {
    if (typeof window === 'undefined') return 4;
    const width = window.innerWidth;
    if (width < 640) return 1; // mobile
    if (width < 1024) return 2; // tablet
    if (width < 1280) return 3; // desktop
    return 4; // large desktop
  };

  // ⭐ Make columns stateful to update on window resize
  const [columns, setColumns] = useState(getColumns());

  // ⭐ Listen for window resize and recalculate columns
  useEffect(() => {
    const handleResize = () => {
      const newColumns = getColumns();
      if (newColumns !== columns) {
        setColumns(newColumns);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [columns]);

  // Create rows from videos (group by columns)
  const rows: Video[][] = [];
  for (let i = 0; i < videos.length; i += columns) {
    rows.push(videos.slice(i, i + columns));
  }

  // ⭐ Calculate row height based on screen size to prevent overlapping
  const getRowHeight = () => {
    if (typeof window === 'undefined') return 380;
    const width = window.innerWidth;
    // Mobile (1 column): taller cards
    if (width < 640) return 320;
    // Tablet (2 columns): medium height
    if (width < 1024) return 340;
    // Desktop (3-4 columns): include larger gaps
    return 380;
  };

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: getRowHeight, // Dynamic row height based on viewport
    overscan: 3, // Render 3 rows above and below viewport
  });

  return (
    <div
      ref={parentRef}
      className="h-[calc(100vh-200px)] overflow-auto px-4 md:px-6 lg:px-10 py-4"
      style={{
        // ⭐ Smooth scrolling with hardware acceleration
        WebkitOverflowScrolling: 'touch',
        transform: 'translateZ(0)',
        scrollBehavior: 'smooth',
      }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const rowVideos = rows[virtualRow.index];
          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              <div
                className="grid gap-4 sm:gap-x-4 md:gap-x-4 lg:gap-x-6 gap-y-8 md:gap-y-10 lg:gap-y-12"
                style={{
                  gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                }}
              >
                {rowVideos.map((video) => (
                  <motion.div
                    key={video.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <VideoCard video={video} />
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
