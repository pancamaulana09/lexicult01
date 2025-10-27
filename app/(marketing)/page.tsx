// app/page.tsx
'use client';

import dynamic from 'next/dynamic';
import Navbar from './components/layout/Navbar';
import Hero from './components/hero/Hero';
import { Suspense } from 'react';

// Dynamic imports for below-the-fold / heavy components
const ThemePresets = dynamic(() => import('./components/Icons/Icons'), { ssr: false });
const TimelineDemo = dynamic(() => import('./components/Timeline/TimelineSection'), { ssr: false });
const TestimonialSection = dynamic(() => import('./components/Testimonial/Tertimonial'), { ssr: false });
const PricingSection = dynamic(() => import('./components/pricing/PricingSection'), { ssr: false });
const FeaturesSection = dynamic(() => import('./components/features/FeaturesSection'), { ssr: false });
const FAQ = dynamic(() => import('./components/FAQ/FAQSection'), { ssr: false });
const ContactSection = dynamic(() => import('./components/Contact/ContactSection'), { ssr: false });
const FooterSection = dynamic(() => import('./components/layout/FooterSection'), { ssr: false });

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden text-foreground transition-colors duration-300">
      {/* Above the fold */}
      <Navbar />
      <Hero />

      {/* Below the fold - lazy loaded */}
      <Suspense fallback={<div className="text-center py-20">Loading content...</div>}>
        <ThemePresets />
        <LazySection>
          <TimelineDemo />
        </LazySection>
        <LazySection>
          <TestimonialSection />
        </LazySection>
        <LazySection>
          <PricingSection />
        </LazySection>
        <LazySection>
          <FeaturesSection />
        </LazySection>
        <LazySection>
          <FAQ />
        </LazySection>
        <LazySection>
          <ContactSection />
        </LazySection>
        <LazySection>
          <FooterSection />
        </LazySection>
      </Suspense>
    </div>
  );
}

// ==========================
// LazySection wrapper using Intersection Observer
// ==========================
import { useState, useEffect, useRef, ReactNode } from 'react';

function LazySection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect(); // Load once
        }
      },
      { rootMargin: '200px' } // Start loading before scroll
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{inView ? children : null}</div>;
}
