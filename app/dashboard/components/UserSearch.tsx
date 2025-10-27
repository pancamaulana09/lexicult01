'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Search } from 'lucide-react';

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

export function UserSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const debouncedQuery = useDebounce(query, 250); // faster debounce for snappier feel
  const router = useRouter();
  const abortControllerRef = useRef<AbortController | null>(null);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch users with aborting previous requests
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);

    // Abort previous fetch
    if (abortControllerRef.current) abortControllerRef.current.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    fetch(`/api/user/search?query=${encodeURIComponent(debouncedQuery)}`, {
      signal: controller.signal,
    })
      .then(res => res.json())
      .then(data => setResults(data.users || []))
      .catch(err => {
        if (err.name !== 'AbortError') {
          // console.logloglogerror(err);
        }
      })
      .finally(() => setLoading(false));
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

  const renderUsers = (size: 'small' | 'large' = 'small') => {
    if (!results.length) return null;

    return (
      <CommandGroup heading="Users">
        {results.map(user => (
          <CommandItem
            key={user.id}
            value={user.displayName}
            onSelect={() => handleSelect(user.displayName)}
            className="cursor-pointer flex items-center gap-3 py-2 px-1 rounded hover:bg-accent/10 transition"
          >
            <Avatar className={size === 'small' ? 'h-8 w-8' : 'h-10 w-10'}>
              <AvatarImage src={user.imageUrl || undefined} alt={user.displayName} />
              <AvatarFallback>{user.displayName.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <p className={size === 'small' ? 'text-sm font-medium truncate' : 'font-medium'}>
                {user.displayName}
              </p>
              <p
                className={
                  size === 'small'
                    ? 'text-xs text-muted-foreground truncate'
                    : 'text-sm text-muted-foreground truncate'
                }
              >
                {user.bio || user.name || 'No bio'}
              </p>
              {user.languages && user.languages.length > 0 && (
                <div className="flex gap-1 mt-1">
                  {user.languages.slice(0, 2).map(lang => (
                    <span
                      key={lang.code}
                      className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded"
                    >
                      {lang.code.toUpperCase()}
                    </span>
                  ))}
                  {user.languages.length > 2 && (
                    <span className="text-xs text-muted-foreground">
                      +{user.languages.length - 2}
                    </span>
                  )}
                </div>
              )}
            </div>
          </CommandItem>
        ))}
      </CommandGroup>
    );
  };

  const input = (
    <CommandInput
      autoFocus
      placeholder="Search users..."
      value={query}
      onValueChange={setQuery}
      className="h-9"
    />
  );

  const commandList = (
    <CommandList>
      {loading && <div className="p-2 text-sm text-muted-foreground animate-pulse">Loading...</div>}
      {!loading && results.length === 0 && debouncedQuery.trim() && (
        <CommandEmpty>No users found.</CommandEmpty>
      )}
      {renderUsers(isMobile ? 'large' : 'small')}
    </CommandList>
  );

  return (
    <>
      {isMobile ? (
        <>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)}>
            <Search className="h-5 w-5" />
            <span className="sr-only">Search users</span>
          </Button>
          <CommandDialog open={open} onOpenChange={setOpen}>
            {input}
            {commandList}
          </CommandDialog>
        </>
      ) : (
        <div className="hidden md:block w-72">
          <Command className="rounded-lg border shadow-md bg-background">
            {input}
            {commandList}
          </Command>
        </div>
      )}
    </>
  );
}
