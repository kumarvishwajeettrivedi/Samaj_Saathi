import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Video } from '@/types/video.types';
import { usePlayerStore } from '../../store/playerStore';
import { formatDuration } from '@/lib/utils/video-utils';
import { ROUTES } from '@/constants/routes';

interface PlayerControlsProps {
  video: Video;
  player?: any; // YouTube IFrame Player (unused, for future use)
  visible: boolean;
}

export const PlayerControls = ({ video, visible }: PlayerControlsProps) => {
  const navigate = useNavigate();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [showSkipForwardAnim, setShowSkipForwardAnim] = useState(false);
  const [showSkipBackwardAnim, setShowSkipBackwardAnim] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);

  const {
    isPlaying,
    currentTime,
    duration,
    bufferedFraction,
    isMuted,
    isPiP,
    togglePlay,
    seekTo,
    skipForward,
    skipBackward,
    toggleMute,
    minimize,
  } = usePlayerStore();

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const buffered = bufferedFraction * 100;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const time = percentage * duration;
    seekTo(time);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const time = percentage * duration;
    setHoverTime(time);
    setHoverX(x);
  };

  const handleProgressMouseLeave = () => {
    setHoverTime(null);
  };

  const handleSkipForwardClick = () => {
    skipForward(10);
    setShowSkipForwardAnim(true);
    setTimeout(() => setShowSkipForwardAnim(false), 600);
  };

  const handleSkipBackwardClick = () => {
    skipBackward(10);
    setShowSkipBackwardAnim(true);
    setTimeout(() => setShowSkipBackwardAnim(false), 600);
  };

  const handleBackClick = () => {
    // Minimize player before navigating back
    minimize();
    navigate(ROUTES.HOME);
  };

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isPiPSupported, setIsPiPSupported] = useState(false);

  // Check PiP support
  useEffect(() => {
    const supported = 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;
    setIsPiPSupported(supported && video.mediaType !== 'YOUTUBE');
  }, [video.mediaType]);

  // Detect iOS on mount
  useEffect(() => {
    const checkIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(checkIOS);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = async () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);

      // ⭐ Unlock orientation when exiting fullscreen on mobile
      if (!isNowFullscreen) {
        const isMobile = window.innerWidth < 768;
        if (isMobile && !isIOS) {
          try {
            // Use any to access experimental Screen Orientation API
            const orientation = screen.orientation as any;
            if (orientation?.unlock) {
              orientation.unlock();
            }
          } catch (e) {
            // Ignore - orientation API not supported or already unlocked
          }
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
    };
  }, [isIOS]);

  const handleFullscreen = async () => {
    const isMobile = window.innerWidth < 768;

    if (document.fullscreenElement) {
      // ⭐ EXIT FULLSCREEN
      await document.exitFullscreen();

      // Remove iOS fullscreen class
      if (isMobile && isIOS) {
        document.documentElement.classList.remove('ios-fullscreen-landscape');
      }

      // Unlock orientation on mobile
      if (isMobile && !isIOS) {
        try {
          // Use any to access experimental Screen Orientation API
          const orientation = screen.orientation as any;
          if (orientation?.unlock) {
            orientation.unlock();
          }
        } catch (e) {
          // Ignore - orientation API not supported
        }
      }
    } else {
      // ⭐ ENTER FULLSCREEN
      try {
        // Request fullscreen on the root element
        await document.documentElement.requestFullscreen();

        // ⭐ LOCK TO LANDSCAPE ON MOBILE (like YouTube, Netflix, Hotstar)
        if (isMobile) {
          if (isIOS) {
            // iOS Safari doesn't support orientation lock
            // Use CSS rotation fallback - add class to force landscape
            document.documentElement.classList.add('ios-fullscreen-landscape');
            console.log('iOS detected - using CSS rotation fallback');
          } else {
            // Android/other mobile browsers - force landscape rotation
            try {
              // Use any to access experimental Screen Orientation API
              const orientation = screen.orientation as any;
              if (orientation?.lock) {
                await orientation.lock('landscape');
                console.log('Screen locked to landscape');
              }
            } catch (e) {
              console.log('Orientation lock not supported:', e);
              // Fallback: continue without orientation lock
            }
          }
        }
      } catch (e) {
        console.error('Fullscreen request failed:', e);
      }
    }
  };

  const handlePiP = async () => {
    if (!isPiPSupported) {
      console.warn('Picture-in-Picture not supported');
      return;
    }

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        // Find the video element
        const videoElement = document.querySelector('video');
        if (videoElement) {
          await videoElement.requestPictureInPicture();
        }
      }
    } catch (error) {
      console.error('PiP error:', error);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 pointer-events-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar gradient */}
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-auto">
            <div className="flex items-center justify-between p-4">
              {/* Left: Back button */}
              <button
                onClick={handleBackClick}
                className="w-10 h-10 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
                aria-label="Go back"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Center: Video title - full width */}
              <h3 className="hidden md:block text-white text-sm md:text-base font-medium truncate flex-1 mx-4">
                {video.title}
              </h3>

              {/* Right: Empty spacer for layout balance */}
              <div className="w-10"></div>
            </div>
          </div>

          {/* Center controls */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-6 pointer-events-auto">
            {/* Skip backward animation text */}
            <AnimatePresence>
              {showSkipBackwardAnim && (
                <motion.div
                  initial={{ opacity: 0, x: -20, y: 0 }}
                  animate={{ opacity: 1, x: -40, y: -40 }}
                  exit={{ opacity: 0, y: -60 }}
                  className="absolute left-0 text-white text-3xl font-bold pointer-events-none"
                >
                  -10s
                </motion.div>
              )}
            </AnimatePresence>

            {/* Skip backward 10s */}
            <button
              onClick={handleSkipBackwardClick}
              className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-all hover:scale-110"
              aria-label="Skip backward 10 seconds"
            >
              <svg className="w-6 h-6 md:w-7 md:h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
                <text x="12" y="16" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">10</text>
              </svg>
            </button>

            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-all hover:scale-110"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <svg className="w-10 h-10 md:w-12 md:h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-10 h-10 md:w-12 md:h-12 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Skip forward 10s */}
            <button
              onClick={handleSkipForwardClick}
              className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center transition-all hover:scale-110"
              aria-label="Skip forward 10 seconds"
            >
              <svg className="w-6 h-6 md:w-7 md:h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/>
                <text x="12" y="16" fontSize="7" fill="white" textAnchor="middle" fontWeight="bold">10</text>
              </svg>
            </button>

            {/* Skip forward animation text */}
            <AnimatePresence>
              {showSkipForwardAnim && (
                <motion.div
                  initial={{ opacity: 0, x: 20, y: 0 }}
                  animate={{ opacity: 1, x: 40, y: -40 }}
                  exit={{ opacity: 0, y: -60 }}
                  className="absolute right-0 text-white text-3xl font-bold pointer-events-none"
                >
                  +10s
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom bar gradient */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent pointer-events-auto">
            {/* Progress bar */}
            <div className="px-4 pt-4">
              <div
                ref={progressBarRef}
                className="relative h-1 group cursor-pointer"
                onClick={handleProgressClick}
                onMouseMove={handleProgressMouseMove}
                onMouseLeave={handleProgressMouseLeave}
              >
                {/* Hover tooltip */}
                {hoverTime !== null && (
                  <div
                    className="absolute bottom-full mb-2 bg-black/90 text-white text-xs px-2 py-1 rounded pointer-events-none"
                    style={{
                      left: hoverX,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    {formatDuration(hoverTime)}
                  </div>
                )}

                {/* Background track */}
                <div className="absolute inset-0 bg-white/20 rounded-full" />

                {/* Buffered progress */}
                <div
                  className="absolute inset-y-0 left-0 bg-white/40 rounded-full transition-all"
                  style={{ width: `${buffered}%` }}
                />

                {/* Current progress */}
                <div
                  className="absolute inset-y-0 left-0 bg-[#ff0000] rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />

                {/* Scrub handle */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `${progress}%`, transform: 'translate(-50%, -50%)' }}
                />
              </div>
            </div>

            {/* Bottom controls */}
            <div className="flex items-center justify-between px-4 py-3">
              {/* Left: Time */}
              <span className="text-white text-xs md:text-sm font-mono">
                {formatDuration(currentTime)} / {formatDuration(duration)}
              </span>

              {/* Right: Control buttons */}
              <div className="flex items-center gap-2">
                {/* Volume/Mute */}
                <button
                  onClick={toggleMute}
                  className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    {isMuted ? (
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                    ) : (
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    )}
                  </svg>
                </button>

                {/* Picture-in-Picture */}
                {isPiPSupported && (
                  <button
                    onClick={handlePiP}
                    className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
                    aria-label={isPiP ? "Exit Picture-in-Picture" : "Picture-in-Picture"}
                    title={isPiP ? "Exit Picture-in-Picture (p)" : "Picture-in-Picture (p)"}
                  >
                    {isPiP ? (
                      // Exit PiP icon
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z"/>
                      </svg>
                    ) : (
                      // Enter PiP icon
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 1.98 2 1.98h18c1.1 0 2-.88 2-1.98V5c0-1.1-.9-2-2-2zm0 16.01H3V4.98h18v14.03z"/>
                      </svg>
                    )}
                  </button>
                )}

                {/* Fullscreen/Minimize Toggle */}
                <button
                  onClick={handleFullscreen}
                  className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  title={isFullscreen ? "Exit fullscreen (f)" : "Fullscreen (f)"}
                >
                  {isFullscreen ? (
                    // Minimize icon - Exit fullscreen (smaller window)
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                    </svg>
                  ) : (
                    // Maximize icon - Enter fullscreen (expand window)
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
