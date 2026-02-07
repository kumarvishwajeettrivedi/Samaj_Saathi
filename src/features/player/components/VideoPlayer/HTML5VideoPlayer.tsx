import { useEffect, useRef, useCallback } from 'react';
import Hls from 'hls.js';
import { usePlayerStore } from '../../store/playerStore';
import { usePictureInPicture } from '../../hooks/usePictureInPicture';
import { Video } from '@/types/video.types';

interface HTML5VideoPlayerProps {
  video: Video;
}

export const HTML5VideoPlayer = ({ video }: HTML5VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const progressIntervalRef = useRef<number>();
  const savePositionIntervalRef = useRef<number>();

  const {
    setIsPlaying,
    currentTime: storeCurrentTime,
    setCurrentTime,
    setDuration,
    setBufferedFraction,
    isMuted,
    isPlaying,
    saveResumePosition,
    getResumePosition,
  } = usePlayerStore();

  const lastSeekRef = useRef<number>(0);

  // ⭐ Picture-in-Picture support
  usePictureInPicture({ videoRef, isYouTube: false });

  // Initialize video player
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const isHLS = video.mediaUrl.includes('.m3u8');

    if (isHLS && Hls.isSupported()) {
      // ⭐ HLS PLAYBACK using hls.js
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
      });

      hls.loadSource(video.mediaUrl);
      hls.attachMedia(videoElement);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log('HLS manifest loaded');
        // Auto-play and restore position after manifest is ready
        const savedPosition = getResumePosition(video.slug);
        if (savedPosition > 5 && savedPosition < videoElement.duration - 10) {
          videoElement.currentTime = savedPosition;
        }
        videoElement.play().catch(err => console.log('Autoplay prevented:', err));
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        console.error('HLS error:', data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log('Network error, trying to recover...');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log('Media error, trying to recover...');
              hls.recoverMediaError();
              break;
            default:
              console.error('Fatal error, cannot recover');
              hls.destroy();
              break;
          }
        }
      });

      hlsRef.current = hls;
    } else if (isHLS && videoElement.canPlayType('application/vnd.apple.mpegurl')) {
      // ⭐ Native HLS support (iOS Safari)
      videoElement.src = video.mediaUrl;
      const savedPosition = getResumePosition(video.slug);
      videoElement.addEventListener('loadedmetadata', () => {
        if (savedPosition > 5 && savedPosition < videoElement.duration - 10) {
          videoElement.currentTime = savedPosition;
        }
        videoElement.play().catch(err => console.log('Autoplay prevented:', err));
      });
    } else {
      // ⭐ Regular MP4 playback
      videoElement.src = video.mediaUrl;
      const savedPosition = getResumePosition(video.slug);
      videoElement.addEventListener('loadedmetadata', () => {
        if (savedPosition > 5 && savedPosition < videoElement.duration - 10) {
          videoElement.currentTime = savedPosition;
        }
        videoElement.play().catch(err => console.log('Autoplay prevented:', err));
      });
    }

    // Cleanup
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [video.mediaUrl, video.slug, getResumePosition]);

  // Sync mute state with store
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Sync play/pause with store
  useEffect(() => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.play().catch(err => console.log('Play failed:', err));
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);

  // ⭐ Sync seeking with store (for seekTo, skip buttons, progress bar clicks)
  useEffect(() => {
    if (!videoRef.current) return;

    const currentVideoTime = videoRef.current.currentTime;
    const diff = Math.abs(storeCurrentTime - currentVideoTime);

    // Only seek if difference is significant (> 0.5s) to avoid feedback loop
    if (diff > 0.5 && storeCurrentTime !== lastSeekRef.current) {
      videoRef.current.currentTime = storeCurrentTime;
      lastSeekRef.current = storeCurrentTime;
    }
  }, [storeCurrentTime]);

  // Video event handlers
  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  }, [setDuration]);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, [setIsPlaying]);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, [setIsPlaying]);

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  }, [setCurrentTime]);

  const handleProgress = useCallback(() => {
    if (videoRef.current && videoRef.current.buffered.length > 0) {
      const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
      const duration = videoRef.current.duration;
      if (duration > 0) {
        setBufferedFraction(bufferedEnd / duration);
      }
    }
  }, [setBufferedFraction]);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    // Auto-play next video logic is handled in VideoPlayerCore
  }, [setIsPlaying]);

  // Poll progress and save position
  useEffect(() => {
    if (!videoRef.current) return;

    // Progress polling
    progressIntervalRef.current = window.setInterval(() => {
      if (videoRef.current) {
        setCurrentTime(videoRef.current.currentTime);

        if (videoRef.current.buffered.length > 0) {
          const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
          const duration = videoRef.current.duration;
          if (duration > 0) {
            setBufferedFraction(bufferedEnd / duration);
          }
        }
      }
    }, 250);

    // Save position every 2 seconds
    savePositionIntervalRef.current = window.setInterval(() => {
      if (videoRef.current) {
        const current = videoRef.current.currentTime;
        const duration = videoRef.current.duration;
        if (current > 5 && current < duration - 10) {
          saveResumePosition(video.slug, current);
        }
      }
    }, 2000);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      if (savePositionIntervalRef.current) {
        clearInterval(savePositionIntervalRef.current);
      }
    };
  }, [setCurrentTime, setBufferedFraction, saveResumePosition, video.slug]);

  return (
    <video
      ref={videoRef}
      className="w-full h-full object-contain bg-black"
      playsInline
      preload="metadata"
      onLoadedMetadata={handleLoadedMetadata}
      onPlay={handlePlay}
      onPause={handlePause}
      onTimeUpdate={handleTimeUpdate}
      onProgress={handleProgress}
      onEnded={handleEnded}
    />
  );
};
