import React from 'react';
import { motion } from 'framer-motion';

export const LIQUID_SPRING = {
  type: 'spring',
  stiffness: 260,
  damping: 22,
  mass: 0.75,
};

export function LiquidPage({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LiquidCard({ children, className = '', onClick }) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.008 }}
      whileTap={{ scale: 0.985 }}
      transition={LIQUID_SPRING}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LiquidTabPill({ layoutId = 'active-liquid-pill', className = '' }) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={LIQUID_SPRING}
      className={className}
    />
  );
}
