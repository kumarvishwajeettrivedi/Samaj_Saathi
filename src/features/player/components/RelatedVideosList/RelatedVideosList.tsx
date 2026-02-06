import { useRef, useState } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { Video } from '@/types/video.types';
import { getVideosByCategory } from '@/lib/api/mockData';
import { formatDuration } from '@/lib/utils/video-utils';

interface RelatedVideosListProps {
  currentVideo: Video;
  layout: 'vertical' | 'horizontal' | 'mobile';
  onVideoSelect?: (video: Video) => void;
}

type DrawerState = 'peek' | 'half' | 'full';

export const RelatedVideosList = ({ currentVideo, layout, onVideoSelect }: RelatedVideosListProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [drawerState, setDrawerState] = useState<DrawerState>('peek');

  const relatedVideos = getVideosByCategory(currentVideo.category.slug).filter(
    (v) => v.slug !== currentVideo.slug
  );

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 300;
    const newScrollLeft = scrollContainerRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
    scrollContainerRef.current.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
  };

  const handleVideoClick = (video: Video) => {
    if (onVideoSelect) {
      onVideoSelect(video);
    }
  };

  const handleDragEnd = (_event: any, info: PanInfo) => {
    const { offset, velocity } = info;

    // Fast swipe down - collapse to peek
    if (velocity.y > 300) {
      setDrawerState('peek');
    }
    // Fast swipe up - expand to half
    else if (velocity.y < -300) {
      setDrawerState('half');
    }
    // Slow drag based on distance
    else {
      if (offset.y > 50) {
        // Dragged down - collapse to peek
        setDrawerState('peek');
      } else if (offset.y < -50) {
        // Dragged up - expand to half
        setDrawerState('half');
      }
      // Stay in current state if minimal movement
    }
  };

  const drawerVariants = {
    peek: { y: '70%' },
    half: { y: '30%' },
    full: { y: '30%' },
  };

  if (relatedVideos.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-400 text-sm">No related videos found</p>
      </div>
    );
  }

  // VERTICAL LAYOUT (Desktop Default Mode - Right Sidebar)
  if (layout === 'vertical') {
    return (
      <div className="w-full h-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <img
              src={currentVideo.category.iconUrl}
              alt={currentVideo.category.name}
              className="w-5 h-5 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h3 className="text-base font-semibold text-white">
              More from {currentVideo.category.name}
            </h3>
          </div>
        </div>

        {/* Vertical scrollable list */}
        <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-hide">
          {relatedVideos.map((video) => (
            <div
              key={video.slug}
              onClick={() => handleVideoClick(video)}
              className="flex gap-2 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors group"
            >
              {/* Thumbnail */}
              <div className="relative flex-shrink-0 w-40 aspect-video rounded-lg overflow-hidden bg-[#1a1a1a]">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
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
            </div>
          ))}
        </div>
      </div>
    );
  }

  // HORIZONTAL LAYOUT (Theater Mode - Below Player)
  if (layout === 'horizontal') {
    return (
      <div className="w-full">
        {/* Header with scroll buttons */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img
              src={currentVideo.category.iconUrl}
              alt={currentVideo.category.name}
              className="w-6 h-6 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h3 className="text-lg font-semibold text-white">
              More from {currentVideo.category.name}
            </h3>
          </div>

          {/* Scroll arrows */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Scroll left"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Scroll right"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Horizontal scroll */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory pr-6 lg:pr-10"
        >
          {relatedVideos.map((video) => (
            <div
              key={video.slug}
              onClick={() => handleVideoClick(video)}
              className="flex-shrink-0 w-[280px] lg:w-[320px] cursor-pointer group snap-start"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-[#1a1a1a] mb-2">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                {video.duration && (
                  <div className="absolute bottom-2 right-2 bg-black/90 text-white text-xs font-semibold px-2 py-1 rounded">
                    {formatDuration(video.duration)}
                  </div>
                )}

                {/* Play icon overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="px-1">
                <h4 className="font-medium text-sm text-white line-clamp-1 mb-1">
                  {video.title}
                </h4>
                {video.views && (
                  <span className="text-xs text-gray-400">{video.views}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // MOBILE LAYOUT (Bottom Sheet)
  return (
    <motion.div
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.1}
      dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
      onDragEnd={handleDragEnd}
      variants={drawerVariants}
      animate={drawerState}
      initial="peek"
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="fixed inset-x-0 bottom-0 bg-[#0f0f0f] rounded-t-[20px] shadow-2xl z-40"
      style={{ height: '100vh' }}
    >
      {/* Drag handle area - draggable */}
      <div
        className="flex items-center justify-center pt-4 pb-3 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-gray-500 rounded-full" />
      </div>

      {/* Header - draggable */}
      <div
        className="flex items-center gap-2 px-4 pb-4 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <img
          src={currentVideo.category.iconUrl}
          alt={currentVideo.category.name}
          className="w-5 h-5 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <h3 className="text-sm font-semibold text-white">
          {currentVideo.category.name}
        </h3>
        <span className="text-xs text-gray-400">({relatedVideos.length})</span>
      </div>

      {/* Scrollable content - prevents drag when scrolling */}
      <div
        className="overflow-y-auto h-full pb-24 px-4 overscroll-contain"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="space-y-3">
          {relatedVideos.map((video) => (
            <div
              key={video.slug}
              onClick={() => handleVideoClick(video)}
              className="flex gap-3 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors active:bg-white/10"
            >
              {/* Thumbnail */}
              <div className="relative flex-shrink-0 w-40 aspect-video rounded-lg overflow-hidden bg-[#1a1a1a]">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {video.duration && (
                  <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded">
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
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default RelatedVideosList;
