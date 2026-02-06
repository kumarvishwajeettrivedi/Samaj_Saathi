import { useState } from 'react';
import { Video } from '@/types/video.types';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils/cn';

interface VideoInfoProps {
  video: Video;
}

export const VideoInfo = ({ video }: VideoInfoProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="py-4 md:py-6 space-y-4">
      {/* ROW 1: Title */}
      <div>
        <h1
          className={cn(
            'text-lg md:text-xl lg:text-2xl font-bold text-white leading-tight',
            !isExpanded && 'line-clamp-2'
          )}
        >
          {video.title}
        </h1>
        {video.title.length > 80 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-gray-400 hover:text-white transition-colors mt-1"
          >
            {isExpanded ? 'Show less' : '...more'}
          </button>
        )}
      </div>

      {/* ROW 2: Description */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="primary" className="flex items-center gap-2">
            <img
              src={video.category.iconUrl}
              alt={video.category.name}
              className="w-4 h-4 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span>{video.category.name}</span>
          </Badge>

          {video.views && (
            <span className="text-sm text-gray-400">{video.views} views</span>
          )}
        </div>

        <p className="text-sm text-gray-300 leading-relaxed">
          Learn AI skills and earn with SamajSaathi. Educational content in Hindi for everyone.
        </p>
      </div>
    </div>
  );
};
