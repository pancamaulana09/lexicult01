'use client';

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, Bot, Search, Mic, MicOff, Volume2, VolumeX
} from "lucide-react";
import { DeviceType, levelColors } from "@/types/index";
import { useTheme } from "@/hooks/useTheme"; // ✅ your theme hook

interface HeaderProps {
  currentDevice: DeviceType;
  userLevel: string;
  loading: boolean;
  isRecording: boolean;
  isMuted: boolean;
  onToggleSidebar: () => void;
  onToggleRecording: () => void;
  onToggleMute: () => void;
  onSearch: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  currentDevice,
  userLevel,
  loading,
  isRecording,
  isMuted,
  onToggleSidebar,
  onToggleRecording,
  onToggleMute,
  onSearch
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { themeClasses } = useTheme(); // ✅ useTheme

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  };

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={` border bg-black border-border px-4 py-4 shadow-sm`}
    >
      <div className="flex items-center justify-between">
        {/* Left section */}
        <div className="flex items-center space-x-3">
          {currentDevice !== "desktop" && (
            <button
              onClick={onToggleSidebar}
              className={`p-2 rounded-lg ${themeClasses.hover}`}
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          )}
          
          <div className="flex items-center space-x-2 ">
            <div>
              <h1 className={`font-semibold ${themeClasses.text} flex items-center space-x-2`}>
                <span>LEXIBOT</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${levelColors[userLevel as keyof typeof levelColors]}`}>
                  {userLevel}
                </span>
              </h1>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {loading ? "Mengetik..." : "Ask me all about Language"}
              </p>
            </div>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-2">
          {/* Search */}
          

          {/* Mic */}
          <button
            onClick={onToggleRecording}
            className={`p-2 rounded-lg transition-colors ${
              isRecording 
                ? "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                : themeClasses.hover
            }`}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Volume */}
          <button
            onClick={onToggleMute}
            className={`p-2 rounded-lg transition-colors ${themeClasses.hover}`}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(Header);
