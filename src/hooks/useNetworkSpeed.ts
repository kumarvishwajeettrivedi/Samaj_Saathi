import { useState, useEffect } from 'react';

export type NetworkSpeed = 'slow' | 'medium' | 'fast';

interface NetworkInfo {
  speed: NetworkSpeed;
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
}

/**
 * Hook to detect network speed and quality
 * Returns 'slow', 'medium', or 'fast' based on connection
 * Also detects if user has enabled data saver mode
 */
export const useNetworkSpeed = (): NetworkInfo => {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    speed: 'fast',
    effectiveType: '4g',
    downlink: 10,
    rtt: 50,
    saveData: false,
  });

  useEffect(() => {
    const updateNetworkInfo = () => {
      // Check if Network Information API is available
      const connection = (navigator as any).connection ||
                        (navigator as any).mozConnection ||
                        (navigator as any).webkitConnection;

      if (connection) {
        const effectiveType = connection.effectiveType || '4g';
        const downlink = connection.downlink || 10; // Mbps
        const rtt = connection.rtt || 50; // Round trip time in ms
        const saveData = connection.saveData || false;

        // Determine speed based on effective type and metrics
        let speed: NetworkSpeed;

        if (saveData) {
          // User has explicitly enabled data saver
          speed = 'slow';
        } else if (effectiveType === 'slow-2g' || effectiveType === '2g') {
          speed = 'slow';
        } else if (effectiveType === '3g' || downlink < 1.5 || rtt > 300) {
          speed = 'medium';
        } else {
          speed = 'fast';
        }

        setNetworkInfo({
          speed,
          effectiveType,
          downlink,
          rtt,
          saveData,
        });
      } else {
        // Fallback: Assume fast connection if API not available
        setNetworkInfo({
          speed: 'fast',
          effectiveType: '4g',
          downlink: 10,
          rtt: 50,
          saveData: false,
        });
      }
    };

    // Initial check
    updateNetworkInfo();

    // Listen for connection changes
    const connection = (navigator as any).connection ||
                      (navigator as any).mozConnection ||
                      (navigator as any).webkitConnection;

    if (connection) {
      connection.addEventListener('change', updateNetworkInfo);

      return () => {
        connection.removeEventListener('change', updateNetworkInfo);
      };
    }
  }, []);

  return networkInfo;
};

/**
 * Simple hook that just returns if network is slow
 * Useful for conditional rendering
 */
export const useIsSlowNetwork = (): boolean => {
  const { speed, saveData } = useNetworkSpeed();
  return speed === 'slow' || saveData;
};
