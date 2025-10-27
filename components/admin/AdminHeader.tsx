// src/components/admin/AdminHeader.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignedIn, UserButton } from "@clerk/nextjs";
import {
  Home,
  Book,
  GraduationCap,
  Notebook,
  MessageSquare,
  Globe,
  Users,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard/admin", icon: Home },
  { name: "Stories", href: "/dashboard/admin/stories", icon: Book },
  { name: "Grammar", href: "/dashboard/admin/grammar", icon: GraduationCap },
  { name: "Vocab", href: "/dashboard/admin/vocab", icon: Notebook },
  { name: "Posts", href: "/dashboard/admin/posts", icon: MessageSquare },
  { name: "Languages", href: "/dashboard/admin/languages", icon: Globe },
  { name: "Users", href: "/dashboard/admin/users", icon: Users },
];

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="bg-black border-b border-gray-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <nav className="flex gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1 px-3 py-2 rounded transition text-sm ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:bg-gray-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>


    </header>
  );
}
