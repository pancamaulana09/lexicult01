// components/navbar/NavbarUserMenu.tsx
'use client';

import { memo, useState, useEffect, useCallback, useRef } from 'react';
import { UserButton } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Command,
  CommandInput,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandList,
} from '@/components/ui/command';
import { useDebounce } from '@/hooks/use-debounce';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/popover';

// Types
type UserResult = {
  id: number;
  displayName: string;
  name: string | null;
  imageUrl: string | null;
  bio?: string;
  totalXp?: number;
  languages?: Array<{
    code: string;
    name: string;
  }>;
};

export const NavbarUserMenu = memo(() => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 250);
  const router = useRouter();
  const abortControllerRef = useRef<AbortController | null>(null);

  // Autofocus input when popover opens
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>(
          '#user-search-input input'
        );
        input?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Fetch results with abort controller
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Abort previous fetch
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    fetch(`/api/user/search?query=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (!controller.signal.aborted) {
          setResults(data.users || []);
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Search failed:', error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  const handleSelect = useCallback(
    (username: string) => {
      setOpen(false);
      setQuery('');
      setResults([]);
      router.push(`/dashboard/user/${username}`);
    },
    [router]
  );

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative group">
          <UserButton
            afterSignOutUrl="/"
            userProfileMode="navigation"
            userProfileUrl="/profile"
            appearance={{
              elements: {
                userButtonOuterBox: 'h-auto',
                userButtonBox: 'p-0',
                userButtonTrigger: 'rounded-full p-0 h-auto hover:ring-2 hover:ring-primary/20 transition-all',
                avatarBox: 'h-8 w-8',
              },
            }}
          />
          <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-background opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="w-80 p-0 overflow-hidden shadow-xl border-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        align="end"
        sideOffset={10}
      >
        <AnimatePresence mode="wait">
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="p-0"
            >
              <Command shouldFilter={false} className="rounded-none border-0">
                <div className="flex items-center border-b px-3">
                  <CommandInput
                    id="user-search-input"
                    placeholder="Search users by name..."
                    value={query}
                    onValueChange={setQuery}
                    className="h-12 border-0 shadow-none focus:ring-0"
                  />
                  {query && (
                    <button
                      onClick={clearSearch}
                      className="ml-2 p-1 hover:bg-accent rounded-md transition-colors"
                      aria-label="Clear search"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <CommandList className="max-h-80">
                  {isLoading ? (
                    <div className="p-4 space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse flex items-center gap-3 p-2">
                          <div className="w-10 h-10 bg-muted rounded-full" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : results.length === 0 && debouncedQuery.trim() ? (
                    <div className="p-8 text-center">
                      <div className="text-2xl mb-2">🔍</div>
                      <CommandEmpty className="text-sm text-muted-foreground">
                        No users found for "{debouncedQuery}"
                      </CommandEmpty>
                      <p className="text-xs text-muted-foreground mt-1">
                        Try searching with a different name
                      </p>
                    </div>
                  ) : (
                    <CommandGroup heading="Users" className="p-2">
                      {results.map((user, index) => (
                        <motion.div
                          key={user.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05, duration: 0.2 }}
                        >
                          <CommandItem
                            value={user.displayName}
                            onSelect={() => handleSelect(user.displayName)}
                            className="cursor-pointer flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                          >
                            <Avatar className="h-10 w-10 border-2 border-background">
                              <AvatarImage
                                src={user.imageUrl || undefined}
                                alt={user.displayName}
                              />
                              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                {user.displayName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-sm font-semibold truncate">
                                  {user.displayName}
                                </p>
                                {user.totalXp && (
                                  <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                                    {user.totalXp.toLocaleString()} XP
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground truncate">
                                {user.bio || user.name || 'No bio available'}
                              </p>
                              {user.languages && user.languages.length > 0 && (
                                <div className="flex gap-1 mt-1">
                                  {user.languages.slice(0, 3).map((lang) => (
                                    <Badge
                                      key={lang.code}
                                      variant="outline"
                                      className="text-xs px-1.5 py-0.5 h-auto"
                                    >
                                      {lang.code.toUpperCase()}
                                    </Badge>
                                  ))}
                                  {user.languages.length > 3 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs px-1.5 py-0.5 h-auto"
                                    >
                                      +{user.languages.length - 3}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                          </CommandItem>
                        </motion.div>
                      ))}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </motion.div>
          )}
        </AnimatePresence>
      </PopoverContent>
    </Popover>
  );
});

NavbarUserMenu.displayName = 'NavbarUserMenu';
