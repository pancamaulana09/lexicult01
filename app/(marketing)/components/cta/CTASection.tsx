'use client';
import { motion } from 'framer-motion';
import { TrendingUp, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CTASection = () => {
  return (
    <section className="relative py-28 px-4 overflow-hidden ">
      {/* Iridescent Animated Background */}
      <div className="absolute inset-0 -z-10 animate-pulse-fast  opacity-30 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto text-center space-y-10">
        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight text-white"
        >
          <span className="block">Ready to Unlock Your</span>
          <span className="block bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">
            Lexicult Power?
          </span>
        </motion.h2>

        {/* Stats Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-3xl mx-auto shadow-2xl shadow-orange-500/10"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Active Learners', value: '10M+' },
              { label: 'Languages', value: '50+' },
              { label: 'Success Rate', value: '85%' },
              { label: 'AI Support', value: '24/7' },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl font-bold text-orange-400">{stat.value}</div>
                <div className="text-sm text-slate-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <Button
            size="lg"
            className="group relative px-8 py-4 text-white bg-gradient-to-r from-orange-500 to-pink-500 hover:from-pink-500 hover:to-orange-500 shadow-lg hover:shadow-pink-400/30 transition duration-300 text-lg"
          >
            <Play className="w-5 h-5 mr-2" />
            Start Free Session
            <TrendingUp className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="text-lg border-white/20 text-white hover:border-white hover:bg-white/10 transition duration-300"
          >
            View Premium Plans
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
