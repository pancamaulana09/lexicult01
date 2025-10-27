"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import Image from "next/image";
import { LEVELS } from "@/lib/constants";
import { Level } from "@/types";
import Dither from "@/components/Reactbits/Dither";

interface LevelSelectionProps {
  selectedLevel: Level;
  setSelectedLevel: (level: Level) => void;
}

export const LevelSelection: React.FC<LevelSelectionProps> = ({
  selectedLevel,
  setSelectedLevel,
}) => {
  return (
    <motion.div
      className="relative border border-white/10 rounded-xl lg:rounded-2xl p-4 lg:p-8 mb-4 lg:mb-6 overflow-hidden bg-black/20 flex flex-col items-center text-center"
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      {/* 🔥 Background Dither Layer */}
      <div className="absolute inset-0 -z-10">
        <div className="relative w-full h-[600px]">
          <Dither
            waveColor={[0.5, 0.5, 0.5]}
            disableAnimation={false}
            enableMouseInteraction={true}
            mouseRadius={0.3}
            colorNum={4}
            waveAmplitude={0.3}
            waveFrequency={3}
            waveSpeed={0.05}
          />
        </div>
      </div>

      {/* ✨ Content Section */}
      <div className="z-10 flex flex-col items-center">
        <h1 className="text-2xl lg:text-6xl font-bold mb-2 lg:mb-4 font-nighty">
          CHOOSE YOUR
          <br />
          LEARNING LEVEL
        </h1>

        <p className="text-sm lg:text-lg mb-4 lg:mb-6 opacity-90 max-w-md">
          Select your proficiency level and start your language learning journey
          today.
        </p>

        {/* 🎯 Level Buttons */}
        <div className="flex flex-wrap justify-center items-center gap-2 lg:gap-3 mb-4">
          {LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`px-3 py-2 lg:px-4 lg:py-2 rounded-lg text-xs lg:text-sm font-medium transition-all ${
                selectedLevel === level
                  ? "bg-primary text-white"
                  : "bg-white/20 text-white hover:bg-[#6c44fc]/30"
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* 🚀 Start Button */}
        <motion.button
          className="bg-primary text-white px-4 py-2 lg:px-6 lg:py-3 rounded-lg font-semibold flex items-center text-sm lg:text-base"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play className="w-4 h-4 lg:w-5 lg:h-5 mr-2" />
          Start Learning {selectedLevel}
        </motion.button>
      </div>

      {/* 🛫 Mascot Image */}
      <motion.div
        className="absolute right-4 lg:right-8 top-1/2 transform -translate-y-1/2 z-20"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <div className="w-58 h-28 lg:w-80 lg:h-80 flex items-center justify-center">
          <Image
            src="/SVG/Pilot.svg"
            alt="Lexicult Mascot"
            width={560}
            height={560}
            className="object-contain z-0"
            priority
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
