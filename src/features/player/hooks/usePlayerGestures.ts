import { useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { usePlayerStore } from '../store/playerStore';

export const usePlayerGestures = () => {
  const { minimize, close } = usePlayerStore();

  // Motion values for smooth drag animation
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 200], [1, 0]);
  const scale = useTransform(y, [0, 200], [1, 0.8]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100; // px
    const velocityThreshold = 500; // px/s

    const shouldClose =
      info.offset.y > threshold || info.velocity.y > velocityThreshold;

    if (shouldClose) {
      close();
    }

    // Reset position if not closing
    y.set(0);
  };

  const handleTap = () => {
    minimize();
  };

  return {
    y,
    opacity,
    scale,
    handleDragEnd,
    handleTap,
  };
};
