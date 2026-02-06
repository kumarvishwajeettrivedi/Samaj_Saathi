import { motion } from 'framer-motion';
import { getCategorizedVideos, getCategories, getAllVideos } from '@/lib/api/mockData';
import { CategorySection } from './CategorySection';
import { VideoCard } from './VideoCard';
import { slideUpVariants } from '@/constants/animation-variants';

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
        variants={slideUpVariants}
        initial="hidden"
        animate="visible"
        className="py-6"
      >
        <div className="px-4 md:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10">
            {allVideos.map((video) => (
              <VideoCard key={video.slug} video={video} />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // Filter by specific category
  const filteredCategories = categories.filter((cat) => cat.slug === selectedCategory);

  return (
    <motion.div
      variants={slideUpVariants}
      initial="hidden"
      animate="visible"
      className="py-6"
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
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-400 text-sm">No videos found in this category</p>
        </div>
      )}
    </motion.div>
  );
};
