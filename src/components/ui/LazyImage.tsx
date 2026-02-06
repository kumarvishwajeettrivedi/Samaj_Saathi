import { useState, useEffect, useRef, ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';
import { useIsSlowNetwork } from '@/hooks/useNetworkSpeed';

interface LazyImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholderSrc?: string;
  width?: number;
  height?: number;
}

// Fallback image (base64 encoded gray placeholder)
const FALLBACK_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="225"%3E%3Crect width="400" height="225" fill="%23374151"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="system-ui" font-size="18" fill="%239CA3AF"%3EImage Unavailable%3C/text%3E%3C/svg%3E';

// Tiny blur placeholder (16x9 aspect ratio, ~200 bytes)
const BLUR_PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"%3E%3Cfilter id="b"%3E%3CfeGaussianBlur stdDeviation="1"/%3E%3C/filter%3E%3Cg filter="url(%23b)"%3E%3Crect width="16" height="9" fill="%23374151"/%3E%3C/g%3E%3C/svg%3E';

export const LazyImage = ({
  src,
  alt,
  placeholderSrc,
  className,
  width = 400,
  height = 225,
  ...props
}: LazyImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const isSlowNetwork = useIsSlowNetwork();

  useEffect(() => {
    // Increase root margin on slow networks for earlier loading
    const rootMargin = isSlowNetwork ? '200px' : '100px';

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin,
        // Load images more aggressively on slow networks
        threshold: isSlowNetwork ? 0 : 0.01,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [isSlowNetwork]);

  const handleError = () => {
    console.warn('Failed to load image:', src);
    setHasError(true);
    setIsLoaded(true); // Show fallback
  };

  // Get image source based on state and network
  const getImageSrc = () => {
    if (hasError) return FALLBACK_IMAGE;
    if (!isInView) return placeholderSrc || BLUR_PLACEHOLDER;
    return src;
  };

  return (
    <div className={cn('relative overflow-hidden bg-gray-800', className)}>
      {/* Blur placeholder background */}
      {!isLoaded && !hasError && (
        <div
          className="absolute inset-0 bg-gray-800"
          style={{
            backgroundImage: `url(${BLUR_PLACEHOLDER})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(10px)',
            transform: 'scale(1.1)', // Prevent blur edges
          }}
        />
      )}

      {/* Loading skeleton animation */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-gray-700/20 to-transparent" />
      )}

      <img
        ref={imgRef}
        src={getImageSrc()}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        // Fetch priority hint - lower priority on slow networks
        fetchPriority={isSlowNetwork ? 'low' : 'auto'}
        className={cn(
          'w-full h-full object-cover transition-opacity',
          // Slower fade-in on slow networks to feel smoother
          isSlowNetwork ? 'duration-500' : 'duration-300',
          isLoaded ? 'opacity-100' : 'opacity-0'
        )}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        {...props}
      />
    </div>
  );
};
