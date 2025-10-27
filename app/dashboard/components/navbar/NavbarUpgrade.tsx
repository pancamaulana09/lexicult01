// components/navbar/NavbarUpgrade.tsx
'use client';

import { memo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Crown, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export const NavbarUpgrade = memo(() => {
  const router = useRouter();

  const handleUpgrade = useCallback(() => {
    router.push('/upgrade');
  }, [router]);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Button
        variant="ghost"
        size="sm"
        className="flex items-center gap-1.5 rounded-full hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-orange-500/10 transition-all duration-200 border border-amber-500/20 hover:border-amber-500/40 group"
        onClick={handleUpgrade}
        aria-label="Upgrade to Pro"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Crown className="h-4 w-4 text-amber-500 group-hover:text-amber-400 transition-colors" />
        </motion.div>
        <span className="hidden sm:inline text-sm font-medium bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent group-hover:from-amber-500 group-hover:to-orange-500">
          Upgrade to Pro
        </span>
        <Sparkles className="h-3 w-3 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      </Button>
    </motion.div>
  );
});

NavbarUpgrade.displayName = 'NavbarUpgrade';
