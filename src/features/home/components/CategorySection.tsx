import { motion } from 'framer-motion';
import { Video } from '@/types/video.types';
import { VideoCard } from './VideoCard';
import { slideUpVariants } from '@/constants/animation-variants';

interface CategorySectionProps {
  categoryName: string;
  categoryIcon: string;
  categorySlug: string;
  videos: Video[];
}

export const CategorySection = ({ categoryName, categoryIcon, videos }: CategorySectionProps) => {
  if (videos.length === 0) return null;

  return (
    <motion.section
      variants={slideUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      className="mb-10 md:mb-12"
    >
      {/* Category header - YouTube-style */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="flex items-center gap-3 mb-4 px-4 md:px-6 lg:px-10"
      >
        <img
          src={categoryIcon}
          alt={categoryName}
          className="w-6 h-6 md:w-7 md:h-7 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <h2 className="text-lg md:text-xl font-semibold text-white">{categoryName}</h2>
      </motion.div>

      {/* YouTube-style grid layout */}
      <div className="px-4 md:px-6 lg:px-10">
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10"
          style={{
            // ⭐ GPU acceleration for grid
            willChange: 'contents',
            transform: 'translateZ(0)',
          }}
        >
          {videos.map((video) => (
            <VideoCard key={video.slug} video={video} />
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};
