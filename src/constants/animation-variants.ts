import { Variants } from 'framer-motion';

// ⭐ GPU-accelerated animations using transform and opacity only
// All animations optimized for 60fps smooth performance

export const fadeInVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.4, 0, 0.2, 1] // Material Design easing
    }
  },
};

export const slideUpVariants: Variants = {
  hidden: {
    y: 20,
    opacity: 0,
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1] // Smooth easing curve
    }
  },
};

export const scaleVariants: Variants = {
  hidden: {
    scale: 0.95,
    opacity: 0,
  },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: [0.4, 0, 0.2, 1],
      // ⭐ Spring physics for natural feel
      type: 'spring',
      stiffness: 300,
      damping: 25
    }
  },
};

export const drawerVariants: Variants = {
  closed: {
    y: '100%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  peek: {
    y: '80%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  half: {
    y: '50%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  full: {
    y: '10%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
};

export const miniPlayerVariants: Variants = {
  hidden: {
    y: 100,
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1] // Ease in
    }
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      mass: 0.8
    }
  },
};

export const rippleVariants: Variants = {
  initial: {
    scale: 0,
    opacity: 0.8,
  },
  animate: {
    scale: 4,
    opacity: 0,
    transition: {
      duration: 0.6,
      ease: [0.4, 0, 0.6, 1] // Smooth ripple
    }
  },
};

// ⭐ New variants for smooth page transitions
export const pageTransitionVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1]
    }
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.3,
      ease: [0.4, 0, 1, 1]
    }
  }
};

// ⭐ Stagger children animation for lists
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};
