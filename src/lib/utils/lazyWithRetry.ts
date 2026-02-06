import { lazy, ComponentType } from 'react';

/**
 * Lazy load component with automatic retry on failure
 * Useful for handling chunk loading errors in production
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retries = 3,
  interval = 1000
): React.LazyExoticComponent<T> {
  return lazy(() => {
    return new Promise<{ default: T }>(async (resolve, reject) => {
      // Check if we've already failed this chunk (avoid infinite loops)
      const hasRefreshed = JSON.parse(
        window.sessionStorage.getItem('chunk-retry-refreshed') || 'false'
      );

      try {
        const component = await componentImport();
        window.sessionStorage.setItem('chunk-retry-refreshed', 'false');
        resolve(component);
      } catch (error) {
        // If this is a chunk loading error and we haven't refreshed yet
        if (!hasRefreshed) {
          console.warn('Chunk loading failed, attempting page refresh...');
          window.sessionStorage.setItem('chunk-retry-refreshed', 'true');
          // Hard reload to get fresh chunks
          window.location.reload();
          return;
        }

        // If we've already refreshed, try retrying the import
        console.warn(`Chunk loading failed, retrying (${retries} attempts left)...`);

        let lastError = error;

        for (let i = 0; i < retries; i++) {
          try {
            await new Promise(resolve => setTimeout(resolve, interval));
            const component = await componentImport();
            console.log('Retry successful!');
            resolve(component);
            return;
          } catch (retryError) {
            console.warn(`Retry ${i + 1} failed`);
            lastError = retryError;
          }
        }

        // All retries failed
        console.error('All chunk loading retries failed:', lastError);
        reject(lastError);
      }
    });
  });
}
