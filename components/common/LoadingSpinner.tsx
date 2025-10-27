"use client";

import React from "react";
import clsx from "clsx";

type LoadingSpinnerProps = {
  size?: number | 'sm' | 'md' | 'lg'; // pixel size or predefined sizes
  color?: string; // Tailwind color utility, like "text-blue-500"
  className?: string;
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 32,
  color = "text-[--primary]",
  className = "",
}) => {
  const getSizeValue = (size: number | 'sm' | 'md' | 'lg'): number => {
    if (typeof size === 'number') return size;
    const sizes = { sm: 16, md: 32, lg: 48 };
    return sizes[size] || 32;
  };

  const sizeValue = getSizeValue(size);

  return (
    <div className={clsx("flex items-center justify-center", className)}>
      <div className="loader" style={{ width: sizeValue, height: sizeValue }} />
    </div>
  );
};

export default LoadingSpinner;
