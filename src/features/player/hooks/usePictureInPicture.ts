import { useEffect, useCallback, RefObject } from 'react';
import { usePlayerStore } from '../store/playerStore';

interface UsePictureInPictureProps {
  videoRef: RefObject<HTMLVideoElement>;
  isYouTube?: boolean;
}

/**
 * Custom hook for Picture-in-Picture functionality
 * Supports both HTML5 video and YouTube IFrame API
 */
export const usePictureInPicture = ({ videoRef, isYouTube = false }: UsePictureInPictureProps) => {
  const { isPiP, setIsPiP } = usePlayerStore();

  // Check if browser supports PiP
  const isPiPSupported = useCallback(() => {
    // YouTube doesn't support native PiP in iframe
    if (isYouTube) return false;

    // Check if document.pictureInPictureEnabled exists
    return 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;
  }, [isYouTube]);

  // Enter Picture-in-Picture mode
  const enterPiP = useCallback(async () => {
    if (!isPiPSupported()) {
      console.warn('Picture-in-Picture is not supported');
      return;
    }

    const video = videoRef.current;
    if (!video) {
      console.warn('Video element not found');
      return;
    }

    try {
      // Check if already in PiP
      if (document.pictureInPictureElement) {
        console.log('Already in Picture-in-Picture mode');
        return;
      }

      // Request PiP
      await video.requestPictureInPicture();
      setIsPiP(true);
      console.log('Entered Picture-in-Picture mode');
    } catch (error) {
      console.error('Failed to enter Picture-in-Picture:', error);
      setIsPiP(false);
    }
  }, [isPiPSupported, videoRef, setIsPiP]);

  // Exit Picture-in-Picture mode
  const exitPiP = useCallback(async () => {
    if (!isPiPSupported()) {
      return;
    }

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiP(false);
        console.log('Exited Picture-in-Picture mode');
      }
    } catch (error) {
      console.error('Failed to exit Picture-in-Picture:', error);
    }
  }, [isPiPSupported, setIsPiP]);

  // Toggle PiP mode
  const togglePiP = useCallback(async () => {
    if (isPiP || document.pictureInPictureElement) {
      await exitPiP();
    } else {
      await enterPiP();
    }
  }, [isPiP, enterPiP, exitPiP]);

  // Listen for PiP events
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isPiPSupported()) return;

    const handleEnterPiP = () => {
      setIsPiP(true);
      console.log('PiP: enterpictureinpicture event');
    };

    const handleLeavePiP = () => {
      setIsPiP(false);
      console.log('PiP: leavepictureinpicture event');
    };

    // Add event listeners
    video.addEventListener('enterpictureinpicture', handleEnterPiP);
    video.addEventListener('leavepictureinpicture', handleLeavePiP);

    // Cleanup
    return () => {
      video.removeEventListener('enterpictureinpicture', handleEnterPiP);
      video.removeEventListener('leavepictureinpicture', handleLeavePiP);
    };
  }, [videoRef, isPiPSupported, setIsPiP]);

  // Auto-exit PiP on unmount
  useEffect(() => {
    return () => {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(console.error);
      }
    };
  }, []);

  return {
    isPiP,
    isPiPSupported: isPiPSupported(),
    enterPiP,
    exitPiP,
    togglePiP,
  };
};
