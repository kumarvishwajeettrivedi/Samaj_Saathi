import { Video } from '@/types/video.types';
import { VideoCard } from './VideoCard';

interface CategorySectionProps {
  categoryName: string;
  categoryIcon: string;
  categorySlug: string;
  videos: Video[];
}

export const CategorySection = ({ categoryName, categoryIcon, videos }: CategorySectionProps) => {
  if (videos.length === 0) return null;

  return (
    <section className="mb-10 md:mb-12">
      {/* Category header - YouTube-style */}
      <div className="flex items-center gap-3 mb-4 px-4 md:px-6 lg:px-10">
        <img
          src={categoryIcon}
          alt={categoryName}
          className="w-6 h-6 md:w-7 md:h-7 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <h2 className="text-lg md:text-xl font-semibold text-white">{categoryName}</h2>
      </div>

      {/* YouTube-style grid layout */}
      <div className="px-4 md:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10">
          {videos.map((video) => (
            <VideoCard key={video.slug} video={video} />
          ))}
        </div>
      </div>
    </section>
  );
};
