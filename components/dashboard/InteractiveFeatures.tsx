'use client';

import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { INTERACTIVE_FEATURES } from '@/lib/constants';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const cardVariants = {
  hidden: { scale: 0.96, opacity: 0, y: 20 },
  visible: (i: number) => ({
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12 + 0.15, duration: 0.25 }
  }),
  hover: { scale: 1.02, y: -4, transition: { duration: 0.15 } },
  tap: { scale: 0.98 }
};

export const InteractiveFeatures: React.FC = () => {
  const router = useRouter();

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
      {INTERACTIVE_FEATURES.map((feature, index) => (
        <motion.div
          key={feature.slug}
          role="button"
          tabIndex={0}
          aria-label={`Open feature ${feature.title}`}
          onClick={() => router.push(feature.href)}
          onKeyDown={(e) => e.key === 'Enter' && router.push(feature.href)}
          className="relative rounded-xl lg:rounded-2xl p-4 lg:p-6 overflow-hidden cursor-pointer group"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileHover="hover"
          whileTap="tap"
          custom={index}
        >
          {/* Background Image */}
          <motion.div
            className="absolute inset-0 z-0"
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.4 }}
          >
            <Image
              src={feature.image}
              alt={feature.title}
              fill
              className="object-cover opacity-20 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
              priority={index < 3}
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </motion.div>

          {/* Content */}
          <div className="relative z-10">
            <span className="text-xs bg-primary inline-block px-2 py-1 rounded mb-3 lg:mb-4 font-medium shadow">
              INTERACTIVE
            </span>

            <h3 className="text-lg lg:text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-sm mb-3 lg:mb-4 opacity-90">{feature.description}</p>
            <div className="text-xs opacity-80 mb-3 lg:mb-4">{feature.type}</div>

            <motion.button
              className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 hover:bg-[#bb4114] transition-colors backdrop-blur-sm rounded-full flex items-center justify-center"
              whileHover={{ scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              aria-label="Play Feature"
              onClick={(e) => {
                e.stopPropagation();
                router.push(feature.href);
              }}
            >
              <Play className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </motion.button>
          </div>
        </motion.div>
      ))}
    </section>
  );
};
