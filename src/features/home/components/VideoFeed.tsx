import { motion } from 'framer-motion';
import { getCategorizedVideos, getCategories, getAllVideos } from '@/lib/api/mockData';
import { CategorySection } from './CategorySection';
import { VirtualVideoGrid } from './VirtualVideoGrid';
import { staggerContainerVariants } from '@/constants/animation-variants';

interface VideoFeedProps {
  selectedCategory: string | null;
}

export const VideoFeed = ({ selectedCategory }: VideoFeedProps) => {
  const categorizedVideos = getCategorizedVideos();
  const categories = getCategories();
  const allVideos = getAllVideos();

  // If "All" is selected, show all videos in one grid (YouTube-style)
  if (!selectedCategory) {
    return (
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="py-6"
      >
        {/* ⭐ Virtual scrolling for optimal performance with large datasets */}
        <VirtualVideoGrid videos={allVideos} />
      </motion.div>
    );
  }

  // Filter by specific category
  const filteredCategories = categories.filter((cat) => cat.slug === selectedCategory);

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="py-6"
      style={{
        // ⭐ Hardware acceleration
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
      }}
    >
      {filteredCategories.length > 0 ? (
        filteredCategories.map((category) => (
          <CategorySection
            key={category.slug}
            categoryName={category.name}
            categoryIcon={category.iconUrl}
            categorySlug={category.slug}
            videos={categorizedVideos[category.slug] || []}
          />
        ))
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center py-12"
        >
          <p className="text-gray-400 text-sm">No videos found in this category</p>
        </motion.div>
      )}
    </motion.div>
  );
};
