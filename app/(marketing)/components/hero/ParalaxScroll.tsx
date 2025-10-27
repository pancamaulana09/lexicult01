'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { ReactNode, useEffect, useRef, useState } from 'react';

interface ParallaxScrollViewProps {
  headerHeight?: number;
  headerImage: ReactNode;
  children: ReactNode;
}

export const ParallaxScrollView = ({
  headerHeight = 300,
  headerImage,
  children,
}: ParallaxScrollViewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const [offsetTop, setOffsetTop] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setOffsetTop(containerRef.current.offsetTop);
    }
  }, []);

  const y = useTransform(scrollY, [offsetTop, offsetTop + 200], [0, -80]);
  const scale = useTransform(scrollY, [offsetTop - 100, offsetTop], [1.2, 1]);

  return (
    <div ref={containerRef} className="relative overflow-hidden">
      {/* Parallax Image */}
      <motion.div
        className="absolute top-0 left-0 w-full z-0"
        style={{ height: headerHeight, y, scale }}
      >
        {headerImage}
      </motion.div>

      {/* Spacer to push content down below header */}
      <div style={{ height: headerHeight }} />

      {/* Scrollable Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12 space-y-6">
        {children}
      </div>
    </div>
  );
};
