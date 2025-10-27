"use client";

import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

// ShadCN UI
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { ChevronUp, User as DefaultUserIcon } from "lucide-react";
import { useUser } from "@clerk/nextjs";

// Constants
import { SIDEBAR_ITEMS } from "@/lib/constants";

// ==============================
// 🎯 Animation Variants
// ==============================
const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

// ==============================
// 👤 User Dropdown
// ==============================
const UserDropdown = () => {
  const { user } = useUser();

  // Display name
  const displayName =
    user?.firstName || user?.lastName
      ? [user.firstName, user.lastName].filter(Boolean).join(" ")
      : user
      ? "User"
      : "Profile";

  // URL-encoded version for routing
  const displayNameSlug = displayName ? encodeURIComponent(displayName) : "user";

  const avatar = user?.imageUrl ? (
    <Image
      src={user.imageUrl}
      alt="User avatar"
      width={16}
      height={16}
      className="rounded-full object-cover"
      priority
    />
  ) : (
    <DefaultUserIcon className="w-4 h-4" />
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton className="w-full flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            {avatar}
            <span className="truncate text-sm">{displayName}</span>
          </div>
          <ChevronUp className="w-4 h-4 opacity-70 rotate-180 transition-transform duration-200 group-data-[state=open]:rotate-0" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]" alignOffset={4}>
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/user/${displayNameSlug}`}>Account</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/signout">Sign out</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ==============================
// 🧩 UserDropdown Wrapper (hydration safe)
// ==============================
const UserDropdownWrapper = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <UserDropdown /> : <SkeletonFooter />;
};

// ==============================
// 🏆 Main Sidebar
// ==============================
export default function AppSidebar() {
  // Memoize sidebar groups
  const sidebarGroups = useMemo(
    () =>
      SIDEBAR_ITEMS.map((section) => (
        <SidebarGroup key={section.id}>
          <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <motion.ul
              variants={listVariants}
              initial="hidden"
              animate="visible"
              className="space-y-1"
              role="group"
              aria-label={section.label}
            >
              {section.items.map((item) => (
                <motion.li key={item.id} variants={itemVariants}>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      className="rounded-md hover:bg-accent transition-colors"
                      aria-label={item.title}
                    >
                      <Link
                        href={item.url}
                        className="flex items-center gap-3 px-2 py-2"
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="text-sm">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </motion.li>
              ))}
            </motion.ul>
          </SidebarGroupContent>
        </SidebarGroup>
      )),
    []
  );

  return (
    <Sidebar collapsible="icon">
      {/* Brand Header */}
      <div className="flex items-center gap-2 p-3 border-b border-border">
        <span className="font-semibold text-lg tracking-wide font-nighty">
          Lexicult
        </span>
      </div>

      {/* Menu */}
      <SidebarContent>{sidebarGroups}</SidebarContent>

      {/* Footer */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserDropdownWrapper />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

// ==============================
// 🦴 Skeleton Fallback
// ==============================
const SkeletonFooter = () => (
  <SidebarMenuButton className="w-full flex items-center gap-2 justify-between">
    <div className="flex items-center gap-2">
      <DefaultUserIcon className="w-4 h-4" />
      <span className="text-sm">Profile</span>
    </div>
    <ChevronUp className="w-4 h-4 opacity-70" />
  </SidebarMenuButton>
);
