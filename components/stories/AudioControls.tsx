'use client';

import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume, VolumeX, Settings } from 'lucide-react';

interface AudioControlsProps {
  isPlaying: boolean;
  audioProgress: number;
  currentTime: number;
  duration: number;
  volume: number;
  playbackSpeed: number;
  audioLoading: boolean;
  audioError: string | null;
  showSubtitles: boolean;
  subtitlePosition: 'bottom' | 'top';
  onPlayPause: () => void;
  onProgressClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVolumeChange: (volume: number) => void;
  onSpeedChange: (speed: number) => void;
  onSkipBackward: () => void;
  onSkipForward: () => void;
  onSubtitlesToggle: (checked: boolean) => void;
  onSubtitlePositionChange: (position: 'bottom' | 'top') => void;
  onSettingsClick: () => void;
  formatTime: (time: number) => string;
}

const AudioControls: React.FC<AudioControlsProps> = ({
  isPlaying,
  audioProgress,
  currentTime,
  duration,
  volume,
  playbackSpeed,
  audioLoading,
  audioError,
  showSubtitles,
  subtitlePosition,
  onPlayPause,
  onProgressClick,
  onVolumeChange,
  onSpeedChange,
  onSkipBackward,
  onSkipForward,
  onSubtitlesToggle,
  onSubtitlePositionChange,
  onSettingsClick,
  formatTime,
}) => {
  return (
    <div
      className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 sm:p-6 md:p-8 border border-blue-200 mb-4 sm:mb-6"
      style={{ background: 'linear-gradient(to bottom right, var(--accent), var(--muted))', borderColor: 'var(--border)' }}
      role="region"
      aria-label="Audio playback controls"
    >
      {audioError && (
        <div className="text-center text-red-600 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg" style={{ color: 'var(--destructive)', backgroundColor: 'var(--destructive) / 0.1', borderColor: 'var(--destructive) / 0.2' }} role="alert" aria-live="polite">
          <p className="font-medium">Audio Error</p>
          <p className="text-sm mt-1">{audioError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition"
            style={{ backgroundColor: 'var(--destructive)', color: 'var(--destructive-foreground)' }}
            aria-label="Retry loading audio"
          >
            Retry
          </button>
        </div>
      )}
      <div className="flex items-center justify-center mb-4 sm:mb-6">
        <div className="relative">
          {audioLoading && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-pulse opacity-25" />
          )}
          <button
            onClick={onPlayPause}
            disabled={audioLoading || !!audioError}
            className={`relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white hover:shadow-lg transition ${
              audioLoading || audioError ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            style={{ background: 'linear-gradient(to bottom right, var(--primary), var(--ring))', color: 'var(--primary-foreground)' }}
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          >
            {audioLoading ? (
              <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-white"></div>
            ) : (
              isPlaying ? <Pause size={24} /> : <Play size={24} />
            )}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div
          className="w-full bg-gray-300 rounded-full h-2 mb-2 cursor-pointer"
          style={{ backgroundColor: 'var(--muted)' }}
          onClick={onProgressClick}
          role="slider"
          aria-label="Audio progress"
          aria-valuenow={Math.round(audioProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          tabIndex={0}
          onKeyDown={(e) => {
            // Keyboard navigation for progress bar - audioElement not available here
            // This would need to be handled by parent component
          }}
        >
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${audioProgress}%`, background: 'linear-gradient(to right, var(--primary), var(--ring))' }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 sm:gap-4 mb-4">
        <button
          className="p-2 hover:bg-white/50 rounded-full transition"
          style={{ color: 'var(--foreground)' }}
          onClick={onSkipBackward}
          aria-label="Skip backward 10 seconds"
        >
          <SkipBack size={20} className="text-gray-700" />
        </button>
        <button
          className="p-3 bg-white rounded-full hover:shadow-lg transition"
          style={{ backgroundColor: 'var(--card)', color: 'var(--primary)' }}
          onClick={() => onVolumeChange(volume === 0 ? 70 : 0)}
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
        >
          {volume === 0 ? <VolumeX size={24} className="text-blue-600" /> : <Volume size={24} className="text-blue-600" />}
        </button>
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className="w-20 sm:w-24 h-1 rounded"
          style={{ accentColor: 'var(--primary)' }}
          aria-label="Volume control"
          aria-valuenow={volume}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${volume}% volume`}
        />
        <button
          className="p-2 hover:bg-white/50 rounded-full transition"
          style={{ color: 'var(--foreground)' }}
          onClick={onSkipForward}
          aria-label="Skip forward 10 seconds"
        >
          <SkipForward size={20} className="text-gray-700" />
        </button>
      </div>

      <div className="text-center text-sm text-gray-600" style={{ color: 'var(--muted-foreground)' }}>
        Speed: <span className="font-bold text-gray-900" style={{ color: 'var(--foreground)' }}>{playbackSpeed}x</span>
        <div className="flex justify-center gap-1 sm:gap-2 mt-2 flex-wrap">
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
            <button
              key={speed}
              onClick={() => onSpeedChange(speed)}
              className={`px-2 py-1 text-xs rounded ${
                playbackSpeed === speed ? 'bg-blue-100 text-blue-600' : 'bg-gray-100'
              }`}
              style={{
                backgroundColor: playbackSpeed === speed ? 'var(--accent)' : 'var(--muted)',
                color: playbackSpeed === speed ? 'var(--primary)' : 'var(--foreground)'
              }}
              aria-label={`Set playback speed to ${speed}x`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700" style={{ color: 'var(--foreground)' }}>Voice Settings</h4>
            <button
              onClick={onSettingsClick}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur transition text-white"
              style={{ backgroundColor: 'var(--muted)', color: 'var(--foreground)' }}
              aria-label="Open voice settings"
            >
              <Settings size={16} />
            </button>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs" style={{ color: 'var(--foreground)' }}>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={showSubtitles}
                onChange={(e) => onSubtitlesToggle(e.target.checked)}
                className="rounded"
                style={{ accentColor: 'var(--primary)' }}
              />
              <span>Subtitles</span>
            </label>
            <div className="flex items-center gap-1">
              <span>Position:</span>
              <select
                value={subtitlePosition}
                onChange={(e) => onSubtitlePositionChange(e.target.value as 'bottom' | 'top')}
                className="px-2 py-1 rounded border text-xs"
                style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
              >
                <option value="bottom">Bottom</option>
                <option value="top">Top</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioControls;