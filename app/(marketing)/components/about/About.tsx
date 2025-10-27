'use client';

import ScrollReveal from '../scrollReveal/ScrollReveal';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function AboutSection() {
  return (
    <section className="relative h-[1500px]  text-white overflow-hidden px-6 md:px-20">
      <div className="flex items-center justify-center h-full">
        <h1></h1>
        <ScrollReveal
          baseOpacity={0}
          enableBlur={true}
          baseRotation={10}
          blurStrength={30}
        >
            When does a man die? When he is hit by a bullet? No! When he suffers a disease? No!
            When he ate a soup made out of a poisonous mushroom? No! A man dies when he is forgotten!
          
        </ScrollReveal>
      </div>
    </section>
  );
}
