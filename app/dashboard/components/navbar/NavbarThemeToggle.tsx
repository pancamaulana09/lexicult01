// components/navbar/NavbarThemeToggle.tsx
'use client';

import { memo, useCallback } from 'react';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sun, Moon, Monitor } from 'lucide-react';

export const NavbarThemeToggle = memo(() => {
  const { theme, setTheme } = useTheme();

  const handleThemeChange = useCallback((newTheme: string) => {
    setTheme(newTheme);
  }, [setTheme]);

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return <Sun className="h-4 w-4 text-amber-500" />;
      case 'dark':
        return <Moon className="h-4 w-4 text-blue-500" />;
      case 'system':
        return <Monitor className="h-4 w-4 text-purple-500" />;
      default:
        return <Sun className="h-4 w-4 text-amber-500" />;
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
      default:
        return 'Light';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full relative hover:bg-accent transition-colors group"
          aria-label={`Current theme: ${getThemeLabel()}. Click to change theme`}
        >
          <motion.div
            key={theme}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative"
          >
            {getThemeIcon()}
          </motion.div>
          <Badge
            variant="secondary"
            className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {theme === 'light' ? '☀️' : theme === 'dark' ? '🌙' : '💻'}
          </Badge>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-48 shadow-xl border-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        sideOffset={10}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="p-2"
        >
          <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground mb-2">
            Choose theme
          </div>

          <DropdownMenuItem
            onClick={() => handleThemeChange('light')}
            className={`cursor-pointer flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors ${
              theme === 'light' ? 'bg-accent' : ''
            }`}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Sun className="h-4 w-4 text-amber-500" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-medium">Light</span>
              <span className="text-xs text-muted-foreground">Bright and clean</span>
            </div>
            {theme === 'light' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="ml-auto"
              >
                <div className="h-2 w-2 bg-primary rounded-full" />
              </motion.div>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => handleThemeChange('dark')}
            className={`cursor-pointer flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors ${
              theme === 'dark' ? 'bg-accent' : ''
            }`}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Moon className="h-4 w-4 text-blue-500" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-medium">Dark</span>
              <span className="text-xs text-muted-foreground">Easy on the eyes</span>
            </div>
            {theme === 'dark' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="ml-auto"
              >
                <div className="h-2 w-2 bg-primary rounded-full" />
              </motion.div>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => handleThemeChange('system')}
            className={`cursor-pointer flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors ${
              theme === 'system' ? 'bg-accent' : ''
            }`}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Monitor className="h-4 w-4 text-purple-500" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-medium">System</span>
              <span className="text-xs text-muted-foreground">Follow system preference</span>
            </div>
            {theme === 'system' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="ml-auto"
              >
                <div className="h-2 w-2 bg-primary rounded-full" />
              </motion.div>
            )}
          </DropdownMenuItem>
        </motion.div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

NavbarThemeToggle.displayName = 'NavbarThemeToggle';
