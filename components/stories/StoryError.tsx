'use client';

import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

interface StoryErrorProps {
  onRetry?: () => void;
  error?: string;
}

const StoryError: React.FC<StoryErrorProps> = ({ onRetry, error }) => {
  const [retryCount, setRetryCount] = React.useState(0);
  const maxRetries = 3;

  const handleRetry = () => {
    if (retryCount < maxRetries) {
      setRetryCount(prev => prev + 1);
      onRetry?.();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center p-4" style={{ background: 'linear-gradient(to bottom right, var(--background), var(--muted))' }}>
      <div className="text-center max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg border border-gray-200" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}>
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" style={{ color: 'var(--destructive)' }} />
        <h1 className="text-2xl font-bold text-gray-900 mb-4" style={{ color: 'var(--foreground)' }}>Something went wrong</h1>
        <p className="text-gray-600 mb-6" style={{ color: 'var(--muted-foreground)' }}>
          We couldn't load this story. {retryCount >= maxRetries ? 'Please check your connection and try again later.' : 'Please try again.'}
          {error && (
            <span className="block mt-2 text-sm text-red-600" style={{ color: 'var(--destructive)' }}>
              Error: {error}
            </span>
          )}
        </p>
        {onRetry && retryCount < maxRetries && (
          <button
            onClick={handleRetry}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)', borderRadius: 'var(--radius)' }}
            aria-label="Retry loading the story"
            disabled={retryCount >= maxRetries}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again {retryCount > 0 && `(${retryCount}/${maxRetries})`}
          </button>
        )}
        {retryCount >= maxRetries && (
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)', borderRadius: 'var(--radius)' }}
            aria-label="Go back to previous page"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </button>
        )}
      </div>
    </div>
  );
};

export default StoryError;