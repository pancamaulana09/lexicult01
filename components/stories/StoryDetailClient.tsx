'use client';

import React, { useState, useMemo, memo, useEffect, useCallback, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Lightbulb, Tag, Atom, Bookmark, BookmarkCheck } from 'lucide-react';
import { VoiceSettings } from './VoiceSettingsPanel';
const QuizSection = lazy(() => import('./QuizSection'));
const VoiceSettingsPanelComponent = lazy(() => import('./VoiceSettingsPanel').then(module => ({ default: module.VoiceSettingsPanel })));
import BackButton from '../common/BackButton';
import StoryHero from './StoryHero';
import StoryStats from './StoryStats';
import StoryTabs from './StoryTabs';
import AudioControls from './AudioControls';
import StoryContent from './StoryContent';
import StorySubtitles from './StorySubtitles';
import BilingualStoryContent from './BilingualStoryContent';
const VocabularySection = lazy(() => import('./VocabularySection'));
const GrammarSection = lazy(() => import('./GrammarSection'));

interface StoryDetailClientProps {
  story: any;
  storyData: {
    id: string;
    slug: string;
    title: string;
    description?: string;
    level: string;
    difficulty: string;
    language: string;
    readingTime: number;
    completionRate: number;
    vocabCount: number;
    grammarCount: number;
    quizCount: number;
    imageUrl: string;
    stats: {
      views: number;
      likes: number;
      bookmarks: number;
    };
  };
  linkedVocabulary: Array<{
    id: string;
    term: string;
    translation: string;
    partOfSpeech: string;
    level: string;
  }>;
  linkedGrammar: Array<{
    id: string;
    title: string;
    level: string;
  }>;
  storyQuizzes: Array<{
    id: string;
    question: string;
    options: string[];
    answer: string;
    difficulty: string;
  }>;
  comments: any[];
}

const StoryDetailClient: React.FC<StoryDetailClientProps> = memo(({
  story,
  storyData,
  linkedVocabulary,
  linkedGrammar,
  storyQuizzes,
  comments
}) => {
  const [activeTab, setActiveTab] = useState<'read' | 'quiz' | 'keywords' | 'grammar'>('read');
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [volume, setVolume] = useState(70);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [quizResults, setQuizResults] = useState<any>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sentences, setSentences] = useState<string[]>([]);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(-1);
  const [sentenceTimings, setSentenceTimings] = useState<number[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [subtitlePosition, setSubtitlePosition] = useState<'bottom' | 'top'>('bottom');
  const [isLoading, setIsLoading] = useState(false);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [showBookmarkFeedback, setShowBookmarkFeedback] = useState(false);
  const defaultVoiceSettings: VoiceSettings = {
    subtitlePosition: 'bottom',
    subtitleSize: 16,
    subtitleColor: '#ffffff',
    subtitleOpacity: 0.9,
    subtitleFont: 'Inter',
    volume: 0.8,
    speed: 1.0,
    pitch: 1.0,
    equalizer: { bass: 0, mid: 0, treble: 0 },
    autoScroll: true,
    highlightSpeed: 0.3,
    pauseOnInteraction: true,
    highlightColor: '#3b82f6',
    highContrast: false,
    largerText: false,
    reducedMotion: false,
    preload: true,
    bufferSize: 30,
    quality: 'medium',
    voicePreset: 'default',
    keyboardShortcuts: true,
    analytics: true,
    readingMode: 'comfort',
    focusMode: false,
    nightMode: false,
    dyslexiaFriendly: false,
  };

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(defaultVoiceSettings);

  const fontSizeClasses = useMemo(() => ({
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-relaxed',
    xl: 'text-xl leading-relaxed',
  } as const), []);

  const getLevelBg = useMemo(() => (level: string) => {
    const map: Record<string, string> = {
      A1: 'bg-green-100 text-green-800',
      A2: 'bg-green-100 text-green-800',
      B1: 'bg-blue-100 text-blue-800',
      B2: 'bg-blue-100 text-blue-800',
      C1: 'bg-purple-100 text-purple-800',
      C2: 'bg-purple-100 text-purple-800',
    };
    return map[level] || 'bg-gray-100 text-gray-800';
  }, []);

  const toggleBookmark = useCallback(async () => {
    if (bookmarkLoading) return;

    setBookmarkLoading(true);
    const previousState = isBookmarked;
    setIsBookmarked(!previousState); // Optimistic update

    try {
      const response = await fetch(`/api/stories/${storyData.slug}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setIsBookmarked(data.bookmarked);
        // Show success feedback
        setShowBookmarkFeedback(true);
        setTimeout(() => setShowBookmarkFeedback(false), 2000);
      } else {
        // Revert optimistic update on failure
        setIsBookmarked(previousState);
        throw new Error(data.message || 'Failed to toggle bookmark');
      }
    } catch (error) {
      // Revert optimistic update on error
      setIsBookmarked(previousState);
      console.error('Error toggling bookmark:', error);
      // Could add toast notification here
      alert('Failed to update bookmark. Please try again.');
    } finally {
      setBookmarkLoading(false);
    }
  }, [storyData.slug, isBookmarked, bookmarkLoading]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleQuizComplete = useCallback((results: any) => {
    setQuizResults(results);
    // Could trigger other actions like updating user stats, showing notifications, etc.
  }, []);

  const handleVoiceSettingsChange = useCallback((newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    // Apply settings to audio element
    if (audioElement) {
      audioElement.volume = newSettings.volume;
      audioElement.playbackRate = newSettings.speed;
    }
    // Apply subtitle settings
    setShowSubtitles(newSettings.subtitlePosition !== 'inline');
    setSubtitlePosition(newSettings.subtitlePosition === 'top' ? 'top' : 'bottom');
  }, [audioElement]);

  const handleApplyVoiceSettings = useCallback(() => {
    // Save settings to localStorage for persistence with error handling
    try {
      localStorage.setItem('voiceSettings', JSON.stringify(voiceSettings));
      // Also save to sessionStorage as backup
      sessionStorage.setItem('voiceSettings', JSON.stringify(voiceSettings));
      setShowVoiceSettings(false);
    } catch (error) {
      console.error('Failed to save voice settings:', error);
      // Could show a toast notification here
    }
  }, [voiceSettings]);

  const handleResetVoiceSettings = useCallback(() => {
    setVoiceSettings(defaultVoiceSettings);
    handleVoiceSettingsChange(defaultVoiceSettings);
  }, [handleVoiceSettingsChange]);

  const togglePlayPause = useCallback(async () => {
    if (audioElement && !audioLoading && !audioError) {
      try {
        if (isPlaying) {
          audioElement.pause();
        } else {
          // Check if audio is ready to play
          if (audioElement.readyState >= 2) { // HAVE_CURRENT_DATA or higher
            await audioElement.play();
          } else {
            setAudioError('Audio not ready to play');
          }
        }
      } catch (error) {
        console.error('Audio play error:', error);
        setAudioError('Failed to play audio. Please try again.');
      }
    }
  }, [audioElement, isPlaying, audioLoading, audioError]);

  // Apply voice settings to audio element when settings change
  useEffect(() => {
    if (audioElement) {
      audioElement.volume = voiceSettings.volume;
      audioElement.playbackRate = voiceSettings.speed;
    }
  }, [audioElement, voiceSettings.volume, voiceSettings.speed]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (audioElement && duration) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      const newTime = percentage * duration;
      audioElement.currentTime = newTime;
      setCurrentTime(newTime);
    }
  }, [audioElement, duration]);

  const handleSentenceClick = useCallback(async (index: number) => {
    if (audioElement && sentenceTimings[index] !== undefined && !audioLoading && !audioError) {
      try {
        audioElement.currentTime = sentenceTimings[index];
        setCurrentTime(sentenceTimings[index]);
        setActiveSentenceIndex(index);
        if (!isPlaying && voiceSettings.autoScroll) {
          if (audioElement.readyState >= 2) {
            await audioElement.play();
            setIsPlaying(true);
          }
        }
      } catch (error) {
        console.error('Audio seek/play error:', error);
        setAudioError('Failed to jump to sentence');
      }
    }
  }, [audioElement, sentenceTimings, isPlaying, audioLoading, audioError, voiceSettings.autoScroll]);

  const formatTime = useCallback((time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  // Parse content into sentences with memoization for performance
  const parsedSentences = useMemo(() => {
    if (!story.content) return [];
    // Remove HTML tags and split into sentences
    const textContent = story.content.replace(/<[^>]*>/g, '').trim();
    const sentenceRegex = /[^.!?]+[.!?]+/g;
    const parsed = textContent.match(sentenceRegex) || [textContent];
    return parsed.map((s: string) => s.trim()).filter((s: string) => s.length > 0);
  }, [story.content]);

  useEffect(() => {
    setSentences(parsedSentences);
  }, [parsedSentences]);

  // Initialize audio element
  useEffect(() => {
    if (story.audioUrl) {
      setAudioLoading(true);
      setAudioError(null);
      const audio = new Audio(story.audioUrl.startsWith('http') ? story.audioUrl : `/audio/de/story/${story.audioUrl}.mp3`);
      audio.preload = voiceSettings.preload ? 'metadata' : 'none'; // Optimize loading based on settings

      const loadStartHandler = () => setAudioLoading(true);
      const loadedMetadataHandler = () => {
        setDuration(audio.duration);
        setAudioLoading(false);
      };
      const timeUpdateHandler = () => {
        setCurrentTime(audio.currentTime);
        setAudioProgress((audio.currentTime / audio.duration) * 100);
        // Update active sentence based on current time with performance optimization
        if (sentenceTimings.length > 0 && !voiceSettings.reducedMotion) {
          const activeIndex = sentenceTimings.findIndex((timing: number, index: number) =>
            audio.currentTime >= timing && (index === sentenceTimings.length - 1 || audio.currentTime < sentenceTimings[index + 1])
          );
          if (activeIndex !== activeSentenceIndex && activeIndex !== -1) {
            setActiveSentenceIndex(activeIndex);
          }
        }
      };
      const endedHandler = () => {
        setIsPlaying(false);
        setActiveSentenceIndex(-1);
      };
      const playHandler = () => setIsPlaying(true);
      const pauseHandler = () => setIsPlaying(false);
      const errorHandler = (e: Event) => {
        console.error('Audio loading error:', e);
        const audioError = e.target as HTMLAudioElement;
        let errorMessage = 'Failed to load audio file';

        // Provide more specific error messages
        if (audioError.error) {
          switch (audioError.error.code) {
            case MediaError.MEDIA_ERR_ABORTED:
              errorMessage = 'Audio loading was aborted';
              break;
            case MediaError.MEDIA_ERR_NETWORK:
              errorMessage = 'Network error while loading audio';
              break;
            case MediaError.MEDIA_ERR_DECODE:
              errorMessage = 'Audio file could not be decoded';
              break;
            case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
              errorMessage = 'Audio format not supported';
              break;
            default:
              errorMessage = 'Unknown audio error occurred';
          }
        }

        setAudioError(errorMessage);
        setAudioLoading(false);
      };
      const canPlayThroughHandler = () => {
        setAudioLoading(false);
        setAudioError(null); // Clear any previous errors
      };

      const stalledHandler = () => {
        setAudioError('Audio playback stalled. Please check your connection.');
      };

      const waitingHandler = () => {
        setAudioLoading(true);
      };

      const playingHandler = () => {
        setAudioLoading(false);
        setAudioError(null);
      };

      audio.addEventListener('loadstart', loadStartHandler);
      audio.addEventListener('loadedmetadata', loadedMetadataHandler);
      audio.addEventListener('timeupdate', timeUpdateHandler);
      audio.addEventListener('ended', endedHandler);
      audio.addEventListener('play', playHandler);
      audio.addEventListener('pause', pauseHandler);
      audio.addEventListener('error', errorHandler);
      audio.addEventListener('canplaythrough', canPlayThroughHandler);
      audio.addEventListener('stalled', stalledHandler);
      audio.addEventListener('waiting', waitingHandler);
      audio.addEventListener('playing', playingHandler);

      setAudioElement(audio);
      return () => {
        audio.removeEventListener('loadstart', loadStartHandler);
        audio.removeEventListener('loadedmetadata', loadedMetadataHandler);
        audio.removeEventListener('timeupdate', timeUpdateHandler);
        audio.removeEventListener('ended', endedHandler);
        audio.removeEventListener('play', playHandler);
        audio.removeEventListener('pause', pauseHandler);
        audio.removeEventListener('error', errorHandler);
        audio.removeEventListener('canplaythrough', canPlayThroughHandler);
        audio.removeEventListener('stalled', stalledHandler);
        audio.removeEventListener('waiting', waitingHandler);
        audio.removeEventListener('playing', playingHandler);
        audio.pause();
        audio.src = ''; // Clear src to prevent memory leaks
        audio.load(); // Reset the media element
      };
    }
  }, [story.audioUrl, sentenceTimings, voiceSettings.preload, voiceSettings.reducedMotion]);

  // Estimate sentence timings if no timestamps available with improved accuracy
  const calculatedTimings = useMemo(() => {
    if (sentences.length === 0 || duration <= 0) return [];

    // Use word-based timing for better accuracy (average speaking rate ~150 words per minute)
    const wordsPerMinute = 150;
    const wordsPerSecond = wordsPerMinute / 60;
    let cumulativeTime = 0;

    const timings = sentences.map((sentence: string) => {
      const time = cumulativeTime;
      // Count words more accurately (split by spaces and filter empty strings)
      const wordCount = sentence.trim().split(/\s+/).filter((word: string) => word.length > 0).length;
      const estimatedDuration = Math.max(wordCount / wordsPerSecond, 0.5); // Minimum 0.5s per sentence
      cumulativeTime += estimatedDuration;
      return time;
    });

    // Adjust total duration to match audio duration
    const totalEstimatedDuration = cumulativeTime;
    if (totalEstimatedDuration > 0) {
      const scaleFactor = duration / totalEstimatedDuration;
      return timings.map((timing: number) => timing * scaleFactor);
    }

    return timings;
  }, [sentences, duration]);

  useEffect(() => {
    setSentenceTimings(calculatedTimings);
  }, [calculatedTimings]);

  // Initialize bookmark state from story data
  useEffect(() => {
    if (story.bookmarks && story.bookmarks.length > 0) {
      setIsBookmarked(true);
    }
  }, [story.bookmarks]);

  // Save reading progress periodically
  useEffect(() => {
    if (currentTime > 0 && duration > 0) {
      const progressData = {
        storyId: storyData.id,
        currentTime,
        progress: (currentTime / duration) * 100,
        lastRead: new Date().toISOString()
      };

      try {
        localStorage.setItem(`storyProgress_${storyData.id}`, JSON.stringify(progressData));
        sessionStorage.setItem(`storyProgress_${storyData.id}`, JSON.stringify(progressData));
      } catch (error) {
        console.error('Failed to save reading progress:', error);
      }
    }
  }, [currentTime, duration, storyData.id]);

  // Load saved reading progress
  useEffect(() => {
    const loadProgress = () => {
      let savedProgress = localStorage.getItem(`storyProgress_${storyData.id}`);
      if (!savedProgress) {
        savedProgress = sessionStorage.getItem(`storyProgress_${storyData.id}`);
      }

      if (savedProgress) {
        try {
          const progressData = JSON.parse(savedProgress);
          if (progressData.currentTime && audioElement && audioElement.duration) {
            // Only restore if it's reasonable (within last 24 hours)
            const lastRead = new Date(progressData.lastRead);
            const now = new Date();
            const hoursDiff = (now.getTime() - lastRead.getTime()) / (1000 * 60 * 60);

            if (hoursDiff < 24) {
              audioElement.currentTime = progressData.currentTime;
            }
          }
        } catch (error) {
          console.error('Error loading saved progress:', error);
        }
      }
    };

    if (audioElement && audioElement.readyState >= 1) {
      loadProgress();
    }
  }, [audioElement, storyData.id]);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Load saved voice settings
  useEffect(() => {
    const loadSettings = () => {
      // Try localStorage first, then sessionStorage as fallback
      let savedSettings = localStorage.getItem('voiceSettings');
      if (!savedSettings) {
        savedSettings = sessionStorage.getItem('voiceSettings');
      }

      if (savedSettings) {
        try {
          const parsedSettings = JSON.parse(savedSettings);
          // Validate settings structure
          if (parsedSettings && typeof parsedSettings === 'object') {
            const mergedSettings = { ...defaultVoiceSettings, ...parsedSettings };
            setVoiceSettings(mergedSettings);
            handleVoiceSettingsChange(mergedSettings);
          }
        } catch (error) {
          console.error('Error loading saved voice settings:', error);
          // Reset to defaults if parsing fails
          setVoiceSettings(defaultVoiceSettings);
        }
      }
    };

    loadSettings();
  }, [handleVoiceSettingsChange]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`min-h-screen ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
      style={{
        background: 'linear-gradient(to bottom, var(--background), #0d1117)',
        color: 'var(--foreground)'
      }}
      role="main"
      aria-label="Story reading experience"
    >
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="sticky top-0 z-40 bg-[var(--background)]/90 backdrop-blur-md border-b border-[var(--border)]"
      >
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <BackButton />
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold mb-2 text-[var(--accent)]">
                {storyData.title}
              </h1>
              <div className="flex items-center justify-center gap-4 text-sm text-[var(--text-muted)]">
                <span className="px-2 py-1 bg-[var(--accent)]/10 text-[var(--accent)] rounded-full">
                  {storyData.level}
                </span>
                <span>{storyData.language || 'Story'}</span>
                <span>{storyData.readingTime} min read</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Bookmark Button */}
              <motion.button
                onClick={toggleBookmark}
                disabled={bookmarkLoading}
                data-bookmark-button
                className={`p-2 rounded-full transition-all duration-300 ${
                  isBookmarked
                    ? 'bg-[var(--accent)] text-white shadow-lg'
                    : 'bg-[var(--muted)] text-[var(--foreground)] hover:bg-[var(--accent)]/20'
                } ${bookmarkLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                whileHover={!bookmarkLoading && !prefersReducedMotion ? { scale: 1.1 } : {}}
                whileTap={!bookmarkLoading && !prefersReducedMotion ? { scale: 0.9 } : {}}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                aria-pressed={isBookmarked}
              >
                {bookmarkLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : isBookmarked ? (
                  <BookmarkCheck size={20} />
                ) : (
                  <Bookmark size={20} />
                )}
              </motion.button>
              <div className="w-4" /> {/* Spacer */}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content Card */}
      <div className="max-w-4xl mx-auto px-6 py-8 pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="max-w-[700px] mx-auto rounded-2xl shadow-[0_0_25px_rgba(14,165,233,0.1)] overflow-hidden"
          style={{
            background: 'linear-gradient(to bottom, var(--background), #0d1117)',
            border: '1px solid var(--border)'
          }}
        >
          {/* Story Tab Content */}
          {activeTab === 'read' && (
            <>
              {/* Audio Player - Floating Bar */}
              {story.audioUrl && (
                <motion.div
                  key="audio-player"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="relative p-4 bg-[var(--sidebar-bg)]/70 backdrop-blur-md border-b border-[var(--border)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Circular Play Button */}
                      <button
                        onClick={togglePlayPause}
                        disabled={audioLoading || !!audioError}
                        className="w-12 h-12 bg-[var(--accent)] hover:bg-[var(--accent)]/80 rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                      >
                        {audioLoading ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        ) : (
                          <div className="w-0 h-0 border-l-[8px] border-l-white border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent ml-1"
                               style={{ transform: isPlaying ? 'rotate(90deg)' : 'none' }} />
                        )}
                      </button>

                      {/* Progress Bar */}
                      <div className="flex-1 mx-4">
                        <div
                          className="w-full h-2 bg-[var(--muted)] rounded-full cursor-pointer"
                          onClick={handleProgressClick}
                          role="slider"
                          aria-label="Audio progress"
                          aria-valuenow={Math.round(audioProgress)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-2 bg-[var(--accent)] rounded-full transition-all duration-300"
                            style={{ width: `${audioProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-[var(--text-muted)] mt-1">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-3">
                      {/* Speed Slider */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--text-muted)]">Speed:</span>
                        <input
                          type="range"
                          min="0.75"
                          max="1.25"
                          step="0.25"
                          value={playbackSpeed}
                          onChange={(e) => {
                            const speed = parseFloat(e.target.value);
                            setPlaybackSpeed(speed);
                            if (audioElement) audioElement.playbackRate = speed;
                          }}
                          className="w-16 h-1 rounded accent-[var(--accent)]"
                          aria-label="Playback speed"
                        />
                        <span className="text-xs text-[var(--foreground)] w-8">{playbackSpeed}x</span>
                      </div>

                      {/* Volume Slider */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--text-muted)]">Vol:</span>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={volume}
                          onChange={(e) => {
                            setVolume(Number(e.target.value));
                            if (audioElement) audioElement.volume = Number(e.target.value) / 100;
                          }}
                          className="w-16 h-1 rounded accent-[var(--accent)]"
                          aria-label="Volume control"
                        />
                      </div>

                      {/* Settings Dropdown */}
                      <button
                        onClick={() => setShowVoiceSettings(true)}
                        className="p-2 hover:bg-[var(--muted)] rounded-full transition-colors"
                        aria-label="Voice settings"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                        </svg>
                      </button>

                      {/* Bookmark Timestamp */}
                      <button
                        onClick={() => {
                          // Add bookmark at current timestamp
                          const timestamp = Math.floor(currentTime);
                          console.log('Bookmark at:', timestamp);
                          // TODO: Implement bookmark timestamp feature
                        }}
                        className="p-2 hover:bg-[var(--muted)] rounded-full transition-colors"
                        aria-label="Bookmark current timestamp"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {audioError && (
                    <div className="mt-2 text-center text-red-400 text-sm">
                      {audioError}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Story Content */}
              <motion.div
                key="story-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="p-6 sm:px-8 sm:py-10"
              >
                <div className="text-lg leading-relaxed text-[var(--text)]">
                  {/* Font Size Controls */}
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[var(--text-muted)]">Font Size:</span>
                      {(['sm', 'base', 'lg', 'xl'] as const).map((size) => (
                        <motion.button
                          key={size}
                          onClick={() => setFontSize(size)}
                          className={`px-3 py-1 rounded text-${size} transition-all duration-200 ${
                            fontSize === size
                              ? 'bg-[var(--accent)] text-white shadow-lg'
                              : 'bg-[var(--muted)] text-[var(--foreground)] hover:bg-[var(--accent)]/20'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label={`Set font size to ${size}`}
                          aria-pressed={fontSize === size}
                        >
                          A
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-sm text-[var(--text-muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showTranslation}
                          onChange={(e) => setShowTranslation(e.target.checked)}
                          className="rounded accent-[var(--accent)]"
                          aria-label="Toggle translation display"
                        />
                        Translation
                      </label>

                      <button
                        onClick={() => setVoiceSettings(prev => ({ ...prev, nightMode: !prev.nightMode }))}
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--muted)] hover:bg-[var(--accent)]/20 transition-colors text-sm"
                        aria-label="Toggle night/day mode"
                      >
                        {voiceSettings.nightMode ? '☀️' : '🌙'} {voiceSettings.nightMode ? 'Day' : 'Night'}
                      </button>
                    </div>
                  </div>

                  {/* Story Content */}
                  {showTranslation && story.translation ? (
                    <BilingualStoryContent
                      originalText={story.content || ''}
                      translationText={story.translation}
                      activeSentenceIndex={activeSentenceIndex}
                      onSentenceClick={handleSentenceClick}
                      fontSize={fontSize}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  ) : sentences.length > 0 ? (
                    sentences.map((sentence, index) => (
                      <motion.span
                        key={index}
                        className={`cursor-pointer transition-all duration-200 ${
                          activeSentenceIndex === index
                            ? 'bg-[var(--accent)] text-white px-2 py-1 rounded-md shadow-lg animate-pulse'
                            : 'hover:bg-[var(--accent)]/20'
                        }`}
                        onClick={() => handleSentenceClick(index)}
                        onDoubleClick={() => {
                          // Tap-to-translate functionality
                          setShowTranslation(!showTranslation);
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        role="button"
                        tabIndex={0}
                        aria-label={`Jump to sentence ${index + 1}. Double-click to toggle translation`}
                      >
                        {sentence}{' '}
                      </motion.span>
                    ))
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: story.content?.replace(/\n/g, '<br />') || 'Content not available' }} />
                  )}
                </div>

              </motion.div>
            </>
          )}

          {/* Quiz Tab Content */}
          {activeTab === 'quiz' && (
            <motion.div
              key="quiz-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="p-6 sm:px-8 sm:py-10"
            >
              <Suspense fallback={<div className="animate-pulse bg-[var(--muted)] h-64 rounded-lg"></div>}>
                <QuizSection
                  storySlug={storyData.slug}
                  quizzes={storyQuizzes}
                  onQuizComplete={handleQuizComplete}
                />
              </Suspense>
            </motion.div>
          )}

          {/* Keywords Tab Content */}
          {activeTab === 'keywords' && (
            <motion.div
              key="keywords-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="p-6 sm:px-8 sm:py-10"
            >
              <Suspense fallback={<div className="animate-pulse bg-[var(--muted)] h-32 rounded-lg"></div>}>
                <VocabularySection
                  linkedVocabulary={linkedVocabulary}
                  getLevelBg={getLevelBg}
                />
              </Suspense>
            </motion.div>
          )}

          {/* Grammar Tab Content */}
          {activeTab === 'grammar' && (
            <motion.div
              key="grammar-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="p-6 sm:px-8 sm:py-10"
            >
              <Suspense fallback={<div className="animate-pulse bg-[var(--muted)] h-32 rounded-lg"></div>}>
                <GrammarSection linkedGrammar={linkedGrammar} />
              </Suspense>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Action Bar - Sticky Bottom */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="sticky bottom-0 z-40 bg-[var(--background)]/90 backdrop-blur border-t border-[var(--border)]"
      >
        <div className="max-w-4xl mx-auto px-6 py-3">
          <div className="flex justify-around">
            {[
              { id: 'read', icon: BookOpen, label: 'Story', active: activeTab === 'read' },
              { id: 'quiz', icon: Lightbulb, label: 'Quiz', active: activeTab === 'quiz' },
              { id: 'keywords', icon: Tag, label: 'Keywords', active: activeTab === 'keywords' },
              { id: 'grammar', icon: Atom, label: 'Grammar', active: activeTab === 'grammar' }
            ].map(({ id, icon: Icon, label, active }) => (
              <motion.button
                key={id}
                onClick={() => setActiveTab(id as 'read' | 'quiz' | 'keywords' | 'grammar')}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 sm:px-4 ${
                  active
                    ? 'text-[var(--accent)] bg-[var(--accent)]/10 shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
                }`}
                whileHover={!prefersReducedMotion ? { scale: 1.05 } : {}}
                whileTap={!prefersReducedMotion ? { scale: 0.95 } : {}}
                aria-label={`Switch to ${label} tab`}
                aria-pressed={active}
              >
                <Icon size={18} className="sm:w-5 sm:h-5" />
                <span className="text-xs font-medium">{label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Bookmark Feedback Toast */}
      {showBookmarkFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.8 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 bg-[var(--background)] border border-[var(--border)] rounded-lg shadow-lg px-4 py-2"
        >
          <div className="flex items-center gap-2 text-sm">
            {isBookmarked ? (
              <>
                <BookmarkCheck size={16} className="text-green-500" />
                <span className="text-[var(--foreground)]">Bookmarked!</span>
              </>
            ) : (
              <>
                <Bookmark size={16} className="text-red-500" />
                <span className="text-[var(--foreground)]">Bookmark removed</span>
              </>
            )}
          </div>
        </motion.div>
      )}


      {/* Voice Settings Panel */}
      <Suspense fallback={
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      }>
        <VoiceSettingsPanelComponent
          isOpen={showVoiceSettings}
          onClose={() => setShowVoiceSettings(false)}
          settings={voiceSettings}
          onSettingsChange={handleVoiceSettingsChange}
          onApplySettings={handleApplyVoiceSettings}
          onResetSettings={handleResetVoiceSettings}
        />
      </Suspense>
    </motion.div>
  );
});

StoryDetailClient.displayName = 'StoryDetailClient';

export default StoryDetailClient;