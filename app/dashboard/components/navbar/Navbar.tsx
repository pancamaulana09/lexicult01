'use client';

import { lazy, Suspense, memo } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

// Lazy load components for better performance
const NavbarUpgrade = lazy(() => import('./NavbarUpgrade').then(mod => ({ default: mod.NavbarUpgrade })));
const NavbarStats = lazy(() => import('./NavbarStats').then(mod => ({ default: mod.NavbarStats })));
const NavbarNotifications = lazy(() => import('./NavbarNotifications').then(mod => ({ default: mod.NavbarNotifications })));
const NavbarSocial = lazy(() => import('./NavbarSocial').then(mod => ({ default: mod.NavbarSocial })));
const NavbarThemeToggle = lazy(() => import('./NavbarThemeToggle').then(mod => ({ default: mod.NavbarThemeToggle })));
const NavbarUserMenu = lazy(() => import('./NavbarUserMenu').then(mod => ({ default: mod.NavbarUserMenu })));
const UserSearch = lazy(() => import('../UserSearch').then(mod => ({ default: mod.UserSearch })));

// Loading fallback component
const NavbarFallback = memo(() => (
  <div className="h-14 px-4 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <SidebarTrigger className="md:hidden" />
      <div className="h-8 w-24 bg-muted animate-pulse rounded-full" />
    </div>
    <div className="flex-1 max-w-md mx-4">
      <div className="h-9 bg-muted animate-pulse rounded-lg" />
    </div>
    <div className="flex items-center gap-1 md:gap-3">
      <div className="h-8 w-16 bg-muted animate-pulse rounded-md" />
      <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
      <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
      <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
      <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
    </div>
  </div>
));

NavbarFallback.displayName = 'NavbarFallback';

// Main navbar component with enhanced design
const Navbar = memo(() => {
  return (
    <nav
      className="h-14 px-4 flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50 border-b border-border/40 shadow-sm"
      role="navigation"
      aria-label="Main navigation"
    >
      {/* LEFT SECTION */}
      <div className="flex items-center gap-2">
        <SidebarTrigger
          className="md:hidden hover:bg-accent transition-colors rounded-md p-1"
          aria-label="Toggle sidebar"
        />
        <Suspense fallback={<div className="h-8 w-24 bg-muted animate-pulse rounded-full" />}>
          <NavbarUpgrade />
        </Suspense>
      </div>

      {/* CENTER SECTION - Search */}
      <div className="flex-1 max-w-md mx-4">
        <Suspense fallback={<div className="h-9 bg-muted animate-pulse rounded-lg" />}>
          <UserSearch />
        </Suspense>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-1 md:gap-3">
        <Suspense fallback={<div className="h-8 w-16 bg-muted animate-pulse rounded-md" />}>
          <NavbarStats />
        </Suspense>

        <Suspense fallback={<div className="h-8 w-8 bg-muted animate-pulse rounded-full" />}>
          <NavbarNotifications />
        </Suspense>

        <Suspense fallback={<div className="h-8 w-8 bg-muted animate-pulse rounded-full" />}>
          <NavbarSocial />
        </Suspense>

        <Suspense fallback={<div className="h-8 w-8 bg-muted animate-pulse rounded-full" />}>
          <NavbarThemeToggle />
        </Suspense>

        <Suspense fallback={<div className="h-8 w-8 bg-muted animate-pulse rounded-full" />}>
          <NavbarUserMenu />
        </Suspense>
      </div>
    </nav>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;