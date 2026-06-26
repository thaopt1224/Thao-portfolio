import React from 'react';
import { Box } from '@mui/material';
import { motion } from 'framer-motion';

export type SlideDirection = 'top' | 'bottom' | 'left' | 'right';

const directionOffset: Record<SlideDirection, { x: number; y: number }> = {
  top: { x: 0, y: -60 },
  bottom: { x: 0, y: 60 },
  left: { x: -60, y: 0 },
  right: { x: 60, y: 0 },
};

interface AnimatedSectionProps {
  direction?: SlideDirection;
  delay?: number;
  duration?: number;
  children: React.ReactNode;
}

const MotionBox = motion(Box);

const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  direction = 'bottom',
  delay = 0,
  duration = 0.7,
  children,
}) => {
  const offset = directionOffset[direction];

  return (
    <MotionBox
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </MotionBox>
  );
};

export default AnimatedSection;
