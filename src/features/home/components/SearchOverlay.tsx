import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getAllVideos } from '@/lib/api/mockData';
import { Video } from '@/types/video.types';
import { ROUTES } from '@/constants/routes';
import { formatDuration } from '@/lib/utils/video-utils';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchOverlay = ({ isOpen, onClose }: SearchOverlayProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Video[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recent-searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Focus input when overlay opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Search videos
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const allVideos = getAllVideos();
      const filtered = allVideos.filter((video) =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.category.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
      setShowSuggestions(true);
    } else {
      setSearchResults([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleVideoClick = (video: Video) => {
    // Save to recent searches
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recent-searches', JSON.stringify(updated));

    // Navigate to video
    navigate(ROUTES.getPlayerRoute(video.slug));
    onClose();
  };

  const handleRecentSearchClick = (query: string) => {
    setSearchQuery(query);
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('recent-searches');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-[#0f0f0f]"
      >
        {/* Header with search input */}
        <div className="sticky top-0 z-10 bg-[#0f0f0f]/95 backdrop-blur-sm border-b border-[#272727]">
          <div className="flex items-center gap-3 px-4 md:px-6 lg:px-8 py-3 max-w-4xl mx-auto">
            {/* Search input with icon */}
            <div className="flex-1 relative">
              <div className="relative">
                {/* Search icon */}
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>

                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search videos..."
                  className="w-full bg-[#121212] border border-[#303030] rounded-full pl-12 pr-12 py-3 text-white text-base placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-[#1a1a1a] transition-all"
                />

                {/* Clear button */}
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
                    aria-label="Clear search"
                  >
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Close button (X) */}
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors flex-shrink-0"
              aria-label="Close search"
            >
              <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search content */}
        <div className="px-4 md:px-6 lg:px-8 py-6 max-w-4xl mx-auto">
          {/* Recent searches */}
          {!searchQuery && recentSearches.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Recent</h3>
                <button
                  onClick={handleClearRecent}
                  className="text-sm text-[#3ea6ff] hover:text-[#5eb8ff] transition-colors font-medium"
                >
                  Clear all
                </button>
              </div>
              <div className="space-y-1">
                {recentSearches.map((query, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleRecentSearchClick(query)}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors text-left group"
                  >
                    <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white flex-1 text-base">{query}</span>
                    <svg className="w-4 h-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Search suggestions/results */}
          {showSuggestions && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {searchResults.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                    {searchResults.length} {searchResults.length === 1 ? 'Result' : 'Results'}
                  </h3>
                </div>
              )}

              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((video, index) => (
                    <motion.button
                      key={video.slug}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleVideoClick(video)}
                      className="flex gap-3 w-full p-2 rounded-xl hover:bg-white/5 transition-all text-left group"
                    >
                      {/* Thumbnail */}
                      <div className="relative flex-shrink-0 w-44 md:w-52 aspect-video rounded-xl overflow-hidden bg-[#1a1a1a]">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                        {video.duration && (
                          <div className="absolute bottom-1.5 right-1.5 bg-black/90 text-white text-xs font-semibold px-1.5 py-0.5 rounded">
                            {formatDuration(video.duration)}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 py-1">
                        <h4 className="font-medium text-base text-white line-clamp-2 mb-1.5 leading-snug">
                          {video.title}
                        </h4>
                        <div className="flex items-center gap-2 mb-1">
                          <img
                            src={video.category.iconUrl}
                            alt={video.category.name}
                            className="w-3.5 h-3.5 object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <span className="text-xs text-gray-500">{video.category.name}</span>
                        </div>
                        {video.views && (
                          <span className="text-xs text-gray-500">{video.views} views</span>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16"
                >
                  <div className="w-20 h-20 mx-auto mb-4 bg-[#1a1a1a] rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <p className="text-white text-lg font-medium mb-1">No results found</p>
                  <p className="text-gray-500 text-sm">Try searching with different keywords</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Empty state - show suggestions */}
          {!searchQuery && recentSearches.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-[#ff0000]/20 to-[#ff0000]/5 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-[#ff0000]/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Search Videos</h3>
              <p className="text-gray-400 text-base">Find educational content across all categories</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
