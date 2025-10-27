"use client";
import React, { useState, useEffect, useRef } from "react";

const steps = [
  {
    title: "Control",
    description:
      "We establish clear boundaries and frameworks to guide efficient workflows, ensuring stability and reliability.",
  },
  {
    title: "Empathy",
    description:
      "Understanding user needs deeply, we design processes that resonate and empower every stakeholder.",
  },
  {
    title: "Optimization",
    description:
      "We improve process automation. We minimize costs and accelerate actions by utilizing modern tools and our know-how, allowing for efficient resource management.",
  },
];

export default function ScrollProgressSteps() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0); // 0 to 1
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return;
      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate how far user has scrolled inside the container (0 to 1)
      const totalScrollable = rect.height - windowHeight;
      let progress = 0;

      if (rect.top < 0 && totalScrollable > 0) {
        progress = Math.min(-rect.top / totalScrollable, 1);
      } else if (rect.top >= 0) {
        progress = 0;
      }

      setScrollProgress(progress);

      // Determine current step by progress
      // split progress into equal thirds for 3 steps
      const stepIndex = Math.min(
        Math.floor(progress * steps.length),
        steps.length - 1
      );
      setCurrentStepIndex(stepIndex);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // initial check

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Progress for the bar inside current step range
  const stepProgress =
    (scrollProgress * steps.length - currentStepIndex) * 100;

  return (
    <div
      ref={containerRef}
      className="max-w-5xl mx-auto px-6 py-20"
      style={{ minHeight: "150vh" }} // tall container to allow scroll
    >
      <div className="relative overflow-hidden">
        {/* Progress Bar behind the title */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 bg-sky-600 opacity-30 rounded-full"
          style={{ width: "100%", height: 6 }}
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1 bg-sky-400 rounded-full transition-all duration-200"
          style={{ width: `${Math.min(Math.max(stepProgress, 0), 100)}%`, height: 6 }}
        />

        <h1 className="text-4xl font-extrabold text-gray-900 mb-6 relative z-10">
          {steps[currentStepIndex].title}
        </h1>
      </div>

      <p className="text-gray-700 max-w-xl text-lg relative z-10">
        {steps[currentStepIndex].description}
      </p>
    </div>
  );
}
