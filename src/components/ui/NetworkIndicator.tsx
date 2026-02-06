import { useNetworkSpeed } from '@/hooks/useNetworkSpeed';
import { useEffect, useState } from 'react';

/**
 * Network speed indicator - shows when on slow connection
 * Automatically hides on fast connections
 */
export const NetworkIndicator = () => {
  const { speed, saveData } = useNetworkSpeed();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show indicator for slow networks or data saver mode
    if (speed === 'slow' || saveData) {
      setShow(true);
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => setShow(false), 5000);
      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [speed, saveData]);

  if (!show) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-yellow-500/90 backdrop-blur-sm text-black px-4 py-2 rounded-full text-sm font-medium shadow-lg flex items-center gap-2">
        <svg
          className="w-4 h-4 animate-pulse"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>
          {saveData ? 'Data Saver Mode Active' : 'Slow Connection Detected'}
        </span>
      </div>
    </div>
  );
};
