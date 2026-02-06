import { Variants } from 'framer-motion';

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const slideUpVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
};

export const scaleVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
};

export const drawerVariants: Variants = {
  closed: { y: '100%' },
  peek: { y: '80%' },
  half: { y: '50%' },
  full: { y: '10%' },
};

export const miniPlayerVariants: Variants = {
  hidden: {
    y: 200,
    opacity: 0,
    transition: { duration: 0.2 }
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
};

export const rippleVariants: Variants = {
  initial: { scale: 0, opacity: 1 },
  animate: {
    scale: 4,
    opacity: 0,
    transition: { duration: 0.6, ease: 'easeOut' }
  },
};
