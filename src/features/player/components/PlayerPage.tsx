import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, PanInfo, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { VideoPlayer } from './VideoPlayer/VideoPlayer';
import { RelatedVideosList } from './RelatedVideosList/RelatedVideosList';
import { VideoInfo } from './VideoInfo/VideoInfo';
import { usePlayerStore } from '../store/playerStore';
import { getVideoBySlug } from '@/lib/api/mockData';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';
import { useIsMobile } from '@/hooks/useMediaQuery';

const PlayerPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isMobile = useIsMobile(); // ⭐ Detect mobile to prevent multiple players

  const { mode, currentVideo, setCurrentVideo, setMode } = usePlayerStore();

  // ⭐ YouTube-style drag-to-minimize for mobile
  const y = useMotionValue(0);
  const controls = useAnimation();

  // Transform video size and position as user drags
  const videoHeight = useTransform(y, [0, 300], ['100%', '60px']);
  const videoOpacity = useTransform(y, [0, 300], [1, 0.95]);
  const contentOpacity = useTransform(y, [0, 150], [0, 1]);
  const videoScale = useTransform(y, [0, 300], [1, 0.28]);

  const handleDragEnd = (_event: any, info: PanInfo) => {
    const { offset, velocity } = info;
    const threshold = 150;
    const velocityThreshold = 500;

    const shouldMinimize =
      offset.y > threshold || velocity.y > velocityThreshold;

    if (shouldMinimize) {
      // Minimize to bottom-right mini player
      setMode('mini');
      navigate(ROUTES.HOME);
    } else {
      // Snap back to full screen
      controls.start({ y: 0 });
      y.set(0);
    }
  };

  useEffect(() => {
    if (slug) {
      const video = getVideoBySlug(slug);
      if (video) {
        // Only set current video if it's different (to avoid re-initialization)
        if (!currentVideo || currentVideo.slug !== video.slug) {
          setCurrentVideo(video);
        }

        // Expand from mini mode if needed
        if (mode === 'hidden' || mode === 'mini') {
          setMode('full');
        }

        document.title = `${video.title} - SamajSaathi`;
      } else {
        navigate(ROUTES.HOME);
      }
    }

    return () => {
      // Keep player state when navigating
    };
  }, [slug, currentVideo, setCurrentVideo, navigate, mode, setMode]);

  // ⭐ Minimize player when component unmounts (user navigates away)
  useEffect(() => {
    return () => {
      // Run on unmount only
      const state = usePlayerStore.getState();
      if (state.currentVideo && (state.mode === 'full' || state.mode === 'theater')) {
        // Use setTimeout to avoid state update during unmount
        setTimeout(() => {
          usePlayerStore.getState().setMode('mini');
        }, 0);
      }
    };
  }, []); // Empty deps - only runs on mount/unmount

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);

      // ⭐ Simplified: Just ensure video continues playing if it was playing
      // Don't aggressively restore mute state - causes re-muting bug!
      setTimeout(() => {
        const { ytPlayer, isPlaying } = usePlayerStore.getState();

        if (!ytPlayer || !ytPlayer.playVideo) return;

        try {
          const state = ytPlayer.getPlayerState?.();
          if (typeof state !== 'number') return;

          // Only resume playback if user was playing and player paused
          if (state !== 1 && isPlaying) {
            ytPlayer.playVideo();
          }
        } catch (e) {
          // Ignore errors
        }
      }, 100);
    };

    // Listen to multiple fullscreen events for cross-browser support
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  if (!currentVideo) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0f0f0f]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#ff0000] border-t-transparent rounded-full animate-spin" />
          <p className="text-white text-sm">Loading video...</p>
        </div>
      </div>
    );
  }

  // Render different layouts based on mode
  // Keep player mounted even in mini mode to preserve YouTube player instance
  const isMiniMode = mode === 'mini';

  const isTheaterMode = mode === 'theater';

  // Only render player UI when not in mini mode
  if (isMiniMode) {
    return (
      <div className="fixed -left-[9999px] -top-[9999px] w-0 h-0 overflow-hidden pointer-events-none" style={{ zIndex: -1 }}>
        <VideoPlayer video={currentVideo} />
      </div>
    );
  }

  // FULLSCREEN MODE - YouTube-style fullscreen layout
  // ⭐ This returns early, so no duplicate VideoPlayer with layouts below
  if (isFullscreen) {
    return (
      <div
        className="relative min-h-screen bg-black overflow-y-auto scrollbar-hide smooth-scroll"
        style={{
          // ⭐ Hardware acceleration for smooth scrolling
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
        }}
      >
        {/* Exit fullscreen button - top left */}
        <button
          onClick={() => document.exitFullscreen()}
          className="fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-black/80 hover:bg-black/90 flex items-center justify-center transition-colors"
          aria-label="Exit fullscreen"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Video player - full width, fills viewport height */}
        <div className="w-full h-screen bg-black flex items-center justify-center">
          <div className="w-full h-full">
            {/* ⭐ Single VideoPlayer instance in fullscreen */}
            <VideoPlayer video={currentVideo} />
          </div>
        </div>

        {/* Content below - full width, scrollable */}
        <div className="bg-[#0f0f0f] min-h-screen w-full">
          {/* Video info - left side */}
          <div className="w-full px-6 lg:px-12 pt-6">
            <VideoInfo video={currentVideo} />
          </div>

          {/* Divider */}
          <div className="w-full px-6 lg:px-12 py-4">
            <div className="border-t border-[#272727]" />
          </div>

          {/* Related videos - full width horizontal scroll */}
          <div className="w-full pl-6 lg:pl-12 pb-12">
            <RelatedVideosList
              currentVideo={currentVideo}
              layout="horizontal"
              onVideoSelect={(video) => {
                navigate(ROUTES.getPlayerRoute(video.slug));
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen bg-[#0f0f0f] smooth-scroll"
      style={{
        // ⭐ Hardware acceleration
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
      }}
    >
      {/* ⭐ CONDITIONAL RENDERING: Only render ONE layout to prevent multiple VideoPlayer instances */}
      <div className={cn(
        'w-full',
        isTheaterMode ? 'max-w-none' : 'max-w-[1800px] mx-auto'
      )}>
        {/* DESKTOP LAYOUT - Only render if NOT mobile */}
        {!isMobile && (
          <>
            {isTheaterMode ? (
              // THEATER MODE: Full width player, content below (like YouTube)
              <div className="w-full">
                {/* Full-width player container */}
                <div className="w-full bg-black" style={{ maxHeight: 'calc(100vh - 56px)' }}>
                  <div className="w-full h-full flex items-center justify-center bg-black">
                    <div className="w-full" style={{ aspectRatio: '16/9', maxHeight: 'calc(100vh - 56px)' }}>
                      <VideoPlayer video={currentVideo} />
                    </div>
                  </div>
                </div>

                {/* Content below player */}
                <div className="bg-[#0f0f0f]">
                  {/* Video info */}
                  <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    <VideoInfo video={currentVideo} />
                  </div>

                  {/* Divider */}
                  <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    <div className="border-t border-[#272727]" />
                  </div>

                  {/* Related videos as horizontal scroll below */}
                  <div className="max-w-7xl mx-auto pl-6 lg:pl-10 py-6">
                    <RelatedVideosList
                      currentVideo={currentVideo}
                      layout="horizontal"
                      onVideoSelect={(video) => {
                        navigate(ROUTES.getPlayerRoute(video.slug));
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              // DEFAULT MODE: Player left (65-70%), Related right (30-35%) - Like YouTube
              <div className="flex gap-6 pl-4 py-4">
                {/* Left: Player + Info (approx 65% width) */}
                <div className="flex-1 min-w-0">
                  <div className="relative w-full bg-black" style={{ aspectRatio: '16/9' }}>
                    <VideoPlayer video={currentVideo} />
                  </div>
                  <VideoInfo video={currentVideo} />
                </div>

                {/* Right: Related videos (approx 26% width) - Scrollable */}
                <div
                  className="flex-shrink-0 w-full smooth-scroll"
                  style={{
                    flex: '0 0 26%',
                    // ⭐ Smooth scrolling for related videos
                    overflowY: 'auto',
                    transform: 'translateZ(0)',
                  }}
                >
                  <RelatedVideosList
                    currentVideo={currentVideo}
                    layout="vertical"
                    onVideoSelect={(video) => {
                      navigate(ROUTES.getPlayerRoute(video.slug));
                    }}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* MOBILE LAYOUT - Only render if IS mobile */}
        {isMobile && (
          <div className="min-h-screen bg-[#0f0f0f] relative overflow-hidden">
            {/* ⭐ Draggable video player container - YouTube style */}
            <motion.div
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.1}
              dragMomentum={false}
              onDragEnd={handleDragEnd}
              animate={controls}
              style={{
                y,
                position: 'relative',
                zIndex: 20,
                touchAction: 'pan-y',
              }}
              className="bg-black"
            >
              {/* Drag handle indicator */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-white/40 rounded-full z-30" />

              {/* Video player */}
              <motion.div
                style={{
                  height: videoHeight,
                  opacity: videoOpacity,
                  transformOrigin: 'top center',
                }}
                className="relative w-full bg-black overflow-hidden"
              >
                <div style={{ aspectRatio: '16/9', height: '100%' }}>
                  <VideoPlayer video={currentVideo} />
                </div>
              </motion.div>

              {/* Video info - hidden when dragging */}
              <motion.div
                style={{ opacity: useTransform(y, [0, 100], [1, 0]) }}
                className="px-4 py-4 bg-[#0f0f0f]"
              >
                <VideoInfo video={currentVideo} />
              </motion.div>
            </motion.div>

            {/* Content below - becomes visible when dragging */}
            <motion.div
              style={{
                opacity: contentOpacity,
                marginTop: '-50px',
              }}
              className="relative z-10 bg-[#0f0f0f]"
            >
              {/* Related videos - YouTube style clean section */}
              <div className="pt-16">
                <RelatedVideosList
                  currentVideo={currentVideo}
                  layout="mobile"
                  onVideoSelect={(video) => {
                    navigate(ROUTES.getPlayerRoute(video.slug));
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerPage;
