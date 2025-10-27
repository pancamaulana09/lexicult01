"use client";

import React from "react";
import { motion } from "framer-motion";
import { Crown, Zap, Award, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@clerk/nextjs";


interface HeaderProps {
  themeClasses: {
    card: string;
    border: string;
  };
  isDarkMode: boolean;
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  themeClasses,
  isDarkMode,
  toggleTheme,
  toggleSidebar,
}) => {

  return (
    <motion.header
      className={`flex items-center justify-between p-4 lg:p-6 border-b bg-sidebar dark:bg-sidebar ${themeClasses.border}`}
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      role="banner"
    >
      {/* Left Section */}
      <div className="flex items-center space-x-3 lg:space-x-5">
        {/* Sidebar toggle for mobile */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Premium Badge */}
        <Badge variant="secondary" className="flex items-center gap-1 px-3 py-2">
          <Crown className="w-4 h-4" />
          <span className="hidden sm:inline">Premium</span>
        </Badge>

        {/* Upgrade Button */}
        <Button size="sm">Upgrade</Button>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4 lg:space-x-6">
        {/* Theme toggle */}
        <ThemeToggle
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
          themeClasses={themeClasses}
        />

        {/* XP Indicator */}
        <Badge variant="outline" className="hidden sm:flex items-center gap-1 px-3 py-2">
          <Zap className="w-4 h-4" />
          <span>1,250 XP</span>
        </Badge>

        {/* Level Indicator */}
        <Badge variant="outline" className="hidden sm:flex items-center gap-1 px-3 py-2">
          <Award className="w-4 h-4" />
          <span>Level 12</span>
        </Badge>

        {/* User Info */}
        
            <span className="hidden sm:inline text-sm font-medium truncate max-w-[6rem]">
              <UserButton/>
            </span>
      </div>
    </motion.header>
  );
};
