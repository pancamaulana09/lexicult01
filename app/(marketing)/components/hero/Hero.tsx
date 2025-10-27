'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import TypingEffect from './TypingEffect';
import FloatingParticles from './FloatingParticles';
import { ArrowRight } from 'lucide-react';
import Iridescence from './Iridescence';
import { useUser } from '@clerk/nextjs';

const Hero = () => {
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 400], [0, 100]);
  const { user } = useUser();

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4"
      aria-label="Hero section"
    >

      {/* Iridescent Background */}
      <div className="absolute inset-0 z-0">
        <Iridescence color={[0.3, 0.2 , 0.9]} mouseReact amplitude={0.2} speed={3.0} />
      </div>

      

      {/* Optional Glass Overlay Motion */}
      <motion.div className="absolute inset-0 bg-transparent" style={{ y: backgroundY }} />

      {/* Center Content */}
      <div className="relative z-20 w-full max-w-6xl text-center">
        {/* Title */}
        <motion.h1
          className="text-white font-nighty leading-[1.1] text-[clamp(8rem,15vw,22rem)] text-glass-reflect"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          Cultivate
        </motion.h1>
        <motion.h1
          className="text-white font-nighty leading-[1.1] text-[clamp(7rem,12vw,20rem)] text-glass-reflect -mt-20"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
                  Fluency.

        </motion.h1>

        {/* Subtext with Typing */}
        <motion.p
          className="mt-4 text-base md:text-lg text-white/70 max-w-2xl mx-auto px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          <TypingEffect text="Select your proficiency level and start your language learning adventure today." delay={40} />
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <Link href={user ? '/dashboard' : '/sign-in'}>
            <Button size="lg" className="text-sm px-6 py-3 font-semibold">
              {user ? 'Get Started' : 'Sign in to get started'}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="lg"
            className="text-white/80 border border-white/30 hover:border-white hover:text-white px-6 py-3"
          >
            Learn More
          </Button>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        aria-hidden
      >
        <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/60 rounded-full mt-2" />
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
