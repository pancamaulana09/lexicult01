'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface BackButtonProps {
  className?: string;
  onClick?: () => void;
  href?: string;
  children?: React.ReactNode;
}

const BackButton: React.FC<BackButtonProps> = ({
  className = '',
  onClick,
  href,
  children
}) => {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (href) {
      router.push(href);
    } else {
      router.back();
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:text-[var(--primary)] transition-colors rounded-lg hover:bg-[var(--muted)]/50 ${className}`}
      aria-label="Go back"
    >
      <ArrowLeft size={16} />
      {children || 'Back'}
    </button>
  );
};

export default BackButton;