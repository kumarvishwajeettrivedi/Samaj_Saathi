import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { VideoPlayer } from './VideoPlayer/VideoPlayer';
import { RelatedVideosList } from './RelatedVideosList/RelatedVideosList';
import { VideoInfo } from './VideoInfo/VideoInfo';
import { usePlayerStore } from '../store/playerStore';
import { getVideoBySlug } from '@/lib/api/mockData';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils/cn';

const PlayerPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { mode, currentVideo, setCurrentVideo, setMode } = usePlayerStore();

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

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);

      // CRITICAL: Force play when entering/exiting fullscreen
      const { ytPlayer, isPlaying } = usePlayerStore.getState();

      if (ytPlayer && ytPlayer.playVideo) {
        // Multiple retry attempts with different delays
        const playAttempts = [50, 150, 300, 500];

        playAttempts.forEach((delay) => {
          setTimeout(() => {
            try {
              // Get current state again (might have changed)
              const state = ytPlayer.getPlayerState?.();

              // Only play if not already playing (state 1 = playing)
              if (state !== 1 && isPlaying) {
                ytPlayer.playVideo();
                console.log(`Play attempt at ${delay}ms`);
              }
            } catch (e) {
              console.warn(`Play attempt failed at ${delay}ms:`, e);
            }
          }, delay);
        });
      }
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
        <VideoPlayer key={currentVideo.slug} video={currentVideo} />
      </div>
    );
  }

  // FULLSCREEN MODE - YouTube-style fullscreen layout
  if (isFullscreen) {
    return (
      <div className="relative min-h-screen bg-black overflow-y-auto scrollbar-hide">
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
            <VideoPlayer key={currentVideo.slug} video={currentVideo} />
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
    <div className="relative min-h-screen bg-[#0f0f0f]">
      {/* DEFAULT MODE: Desktop has player 65-70% left, related videos 30-35% right */}
      {/* THEATER MODE: Player full width, related videos below */}

      <div className={cn(
        'w-full',
        isTheaterMode ? 'max-w-none' : 'max-w-[1800px] mx-auto'
      )}>
        {/* DESKTOP LAYOUT */}
        <div className="hidden md:block">
          {isTheaterMode ? (
            // THEATER MODE: Full width player, content below (like YouTube)
            <div className="w-full">
              {/* Full-width player container */}
              <div className="w-full bg-black" style={{ maxHeight: 'calc(100vh - 56px)' }}>
                <div className="w-full h-full flex items-center justify-center bg-black">
                  <div className="w-full" style={{ aspectRatio: '16/9', maxHeight: 'calc(100vh - 56px)' }}>
                    <VideoPlayer key={currentVideo.slug} video={currentVideo} />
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
                  <VideoPlayer key={currentVideo.slug} video={currentVideo} />
                  <VideoInfo video={currentVideo} />
                </div>

                {/* Right: Related videos (approx 26% width) - Scrollable */}
                <div className="flex-shrink-0 w-full" style={{ flex: '0 0 26%' }}>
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
        </div>

          {/* MOBILE LAYOUT: Always full width player at top, content below */}
          <div className="md:hidden">
            <div className="relative w-full bg-black" style={{ aspectRatio: '16/9', minHeight: '200px' }}>
              <VideoPlayer key={currentVideo.slug} video={currentVideo} />
            </div>

            <div className="px-4 py-4 pb-2">
              <VideoInfo video={currentVideo} />
            </div>

            <div className="border-t border-[#272727]">
              <RelatedVideosList
                currentVideo={currentVideo}
                layout="mobile"
                onVideoSelect={(video) => {
                  navigate(ROUTES.getPlayerRoute(video.slug));
                }}
              />
            </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;
