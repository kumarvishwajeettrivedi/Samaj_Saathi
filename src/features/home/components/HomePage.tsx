import { useState } from 'react';
import { VideoFeed } from './VideoFeed';
import { SearchOverlay } from './SearchOverlay';
import { usePlayerStore } from '@/features/player/store/playerStore';

const HomePage = () => {
  const playerMode = usePlayerStore((state) => state.mode);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const categories = [
    { name: 'All', slug: null },
    { name: 'Social Media AI', slug: 'social-media-ai' },
    { name: 'AI Income', slug: 'ai-income' },
    { name: 'AI Essentials', slug: 'ai-essentials' },
  ];

  return (
    <>
      {/* Search overlay */}
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <div className="min-h-screen bg-[#0f0f0f]">
        {/* Header - YouTube style */}
        <header className="sticky top-0 z-40 bg-[#0f0f0f]/95 backdrop-blur-sm border-b border-[#272727]">
        <div className="px-4 md:px-6 lg:px-10 py-3 md:py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-br from-[#ff0000] to-[#cc0000] rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 md:w-6 md:h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/>
                </svg>
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-white font-['Roboto']">
                SamajSaathi
              </h1>
            </div>

            {/* Search icon */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Search"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

          {/* Category filter chips - YouTube style */}
          <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide smooth-scroll">
            {categories.map((category) => (
              <button
                key={category.slug || 'all'}
                onClick={() => setSelectedCategory(category.slug)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ease-out whitespace-nowrap ${
                  selectedCategory === category.slug
                    ? 'bg-white text-black hover:bg-gray-200'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                style={{
                  // ⭐ GPU acceleration for smooth hover
                  willChange: 'transform, background-color',
                  transform: 'translateZ(0)',
                }}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </header>

        {/* Main content */}
        <main
          className={`${
            playerMode === 'mini' ? 'pb-20' : 'pb-6'
          } transition-all duration-300 ease-out smooth-scroll`}
          style={{
            // ⭐ Hardware acceleration
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
          }}
        >
          <VideoFeed selectedCategory={selectedCategory} />
        </main>
      </div>
    </>
  );
};

export default HomePage;
