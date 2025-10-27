"use client";
import React, { useState, useEffect } from "react";
import { motion, useAnimation } from "framer-motion";

interface ThemePreset {
  name: string;
  colors: string[];
}

const presets: ThemePreset[] = [
  { name: "German", colors: ["bg-black", "bg-red-600", "bg-yellow-400"] },
  { name: "French", colors: ["bg-blue-600", "bg-white", "bg-red-600"] },
  { name: "Japanese", colors: ["bg-white border border-gray-300", "bg-red-600", "bg-white border border-gray-300"] },
  { name: "Spanish", colors: ["bg-red-600", "bg-yellow-400", "bg-red-600"] },
  { name: "English", colors: ["bg-blue-700", "bg-white", "bg-red-700"] },
  { name: "Italian", colors: ["bg-green-600", "bg-white", "bg-red-600"] },
  { name: "Chinese", colors: ["bg-red-600", "bg-yellow-400", "bg-red-600"] },
];

// Split presets into roughly 3 lines
const splitIntoLines = (arr: ThemePreset[], lines = 3) => {
  const perLine = Math.ceil(arr.length / lines);
  const result = [];
  for (let i = 0; i < lines; i++) {
    result.push(arr.slice(i * perLine, (i + 1) * perLine));
  }
  return result;
};

const SCROLL_DISTANCE = 300;
const SCROLL_DURATION = 20;

export default function ThemePresets() {
  const [selected, setSelected] = useState<string>("");

  const lines = splitIntoLines(presets, 3);

  const scrollAnimation = (controls: any, direction: number) => {
    const animate = async () => {
      while (true) {
        await controls.start({
          x: direction * SCROLL_DISTANCE,
          transition: { duration: SCROLL_DURATION, ease: "linear" },
        });
        await controls.set({ x: 0 });
      }
    };
    animate();
  };

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "linear-gradient(to top, #17181c, black)" }}
    >
      <div className="max-w-7xl w-full text-center">
        <button className="inline-flex items-center px-4 py-1 mb-4 rounded-full bg-gray-100 text-sm font-medium text-sky-600 shadow-sm ring-1 ring-inset ring-sky-300 select-none">
          ✦ Language Themes
        </button>

        <h2 className="text-3xl font-extrabold text-gray-200 mb-2">
          Explore Languages Through Colors
        </h2>
        <p className="text-gray-400 mb-10 max-w-xl mx-auto">
          Select a language flag to immerse yourself in its vibrant culture.
        </p>

        <div className="space-y-6 flex flex-col items-center">
          {lines.map((line, index) => {
            const direction = index % 2 === 0 ? 1 : -1;
            const controls = useAnimation();

            useEffect(() => {
              scrollAnimation(controls, direction);
            }, [controls, direction]);

            const duplicatedLine = [...line, ...line];

            return (
              <div
                key={index}
                className="overflow-hidden relative w-full max-w-5xl"
                style={{ height: 48 }}
              >
                <motion.div
                  animate={controls}
                  className="flex gap-4 whitespace-nowrap justify-center"
                  style={{ cursor: "pointer" }}
                >
                  {duplicatedLine.map(({ name, colors }, i) => {
                    const isSelected = selected === name;
                    return (
                      <motion.button
                        key={`${name}-${i}`}
                        onClick={() => setSelected(name)}
                        initial={{ opacity: 0.3, scale: 0.9, translateZ: -20 }}
                        animate={{
                          opacity: [0.3, 1, 0.3],
                          scale: [0.9, 1, 0.9],
                          translateZ: [-20, 0, -20],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatType: "loop",
                          delay: i * 0.15,
                          ease: "easeInOut",
                        }}
                        className={`flex items-center gap-3 px-5 py-2 rounded-full transition
                          ${
                            isSelected
                              ? "bg-sky-700 text-white ring-2 ring-sky-400"
                              : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                          }`}
                      >
                        <div className="flex gap-1">
                          {colors.map((color, idx) => (
                            <span
                              key={idx}
                              className={`${color} w-5 h-5 rounded-full`}
                              style={color.includes("border") ? { borderWidth: "1px" } : {}}
                            />
                          ))}
                        </div>
                        <span className="font-semibold">{name}</span>
                      </motion.button>
                    );
                  })}
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
