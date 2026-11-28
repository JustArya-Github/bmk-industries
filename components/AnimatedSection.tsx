import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  variant?: 'fade' | 'zoom' | 'blur';
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({ 
  children, 
  className = '', 
  delay = 0,
  duration = 0.8,
  direction = 'up',
  variant = 'fade'
}) => {
  const directionOffset = {
    up: { x: 0, y: 30 },
    down: { x: 0, y: -30 },
    left: { x: 30, y: 0 },
    right: { x: -30, y: 0 },
    none: { x: 0, y: 0 },
  };

  const variants = {
    fade: {
      initial: { opacity: 0, ...directionOffset[direction] },
      animate: { opacity: 1, x: 0, y: 0 }
    },
    zoom: {
      initial: { opacity: 0, scale: 0.95, ...directionOffset[direction] },
      animate: { opacity: 1, scale: 1, x: 0, y: 0 }
    },
    blur: {
      initial: { opacity: 0, filter: 'blur(10px)', ...directionOffset[direction] },
      animate: { opacity: 1, filter: 'blur(0px)', x: 0, y: 0 }
    }
  };

  return (
    <motion.div
      initial={variants[variant].initial}
      whileInView={variants[variant].animate}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ 
        duration, 
        delay, 
        ease: [0.22, 1, 0.36, 1] // Custom quintic easeOut for premium feel
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedSection;
