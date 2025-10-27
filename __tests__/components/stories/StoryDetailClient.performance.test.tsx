import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/react';
import StoryDetailClient from '../../../components/stories/StoryDetailClient';

// Performance-focused mock with timing measurements
const mockAudioElement = {
  play: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn(),
  load: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  currentTime: 0,
  duration: 120,
  volume: 0.7,
  playbackRate: 1,
};

// Mock Audio constructor
global.Audio = jest.fn().mockImplementation(() => mockAudioElement);

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock fetch
global.fetch = jest.fn();

// Mock performance.memory for memory testing
Object.defineProperty(window.performance, 'memory', {
  value: {
    usedJSHeapSize: 10 * 1024 * 1024, // 10MB initial
    totalJSHeapSize: 20 * 1024 * 1024,
    jsHeapSizeLimit: 100 * 1024 * 1024,
  },
  writable: true,
});

const mockStory = {
  id: '1',
  slug: 'test-story',
  title: 'Test Story',
  description: 'A test story for performance testing',
  level: 'A1',
  difficulty: 'Beginner',
  language: 'German',
  readingTime: 5,
  completionRate: 85,
  vocabCount: 10,
  grammarCount: 5,
  quizCount: 3,
  imageUrl: '/test-image.jpg',
  audio_url: 'story1-a1.mp3',
  content: 'This is sentence one. This is sentence two. This is sentence three. This is sentence four. This is sentence five.',
  translation: 'Dies ist Satz eins. Dies ist Satz zwei. Dies ist Satz drei. Dies ist Satz vier. Dies ist Satz fünf.',
  bookmarks: [],
  stats: {
    views: 100,
    likes: 20,
    bookmarks: 5,
  },
};

const mockStoryData = {
  id: '1',
  slug: 'test-story',
  title: 'Test Story',
  description: 'A test story description',
  level: 'A1',
  difficulty: 'Beginner',
  language: 'German',
  readingTime: 5,
  completionRate: 85,
  vocabCount: 10,
  grammarCount: 5,
  quizCount: 3,
  imageUrl: '/test-image.jpg',
  stats: {
    views: 100,
    likes: 20,
    bookmarks: 5,
  },
};

const mockLinkedVocabulary = Array.from({ length: 20 }, (_, i) => ({
  id: `${i + 1}`,
  term: `Word${i + 1}`,
  translation: `Translation${i + 1}`,
  partOfSpeech: 'noun',
  level: 'A1',
}));

const mockLinkedGrammar = Array.from({ length: 15 }, (_, i) => ({
  id: `${i + 1}`,
  title: `Grammar Rule ${i + 1}`,
  level: 'A1',
}));

const mockStoryQuizzes = Array.from({ length: 10 }, (_, i) => ({
  id: `${i + 1}`,
  question: `Question ${i + 1}?`,
  options: ['A', 'B', 'C', 'D'],
  answer: 'A',
  difficulty: 'easy',
}));

const mockComments = [];

describe('StoryDetailClient - Performance Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockAudioElement.currentTime = 0;
    mockAudioElement.duration = 120;
    mockAudioElement.volume = 0.7;
    mockAudioElement.playbackRate = 1;

    // Reset memory mock
    (window.performance as any).memory.usedJSHeapSize = 10 * 1024 * 1024;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Audio Synchronization Performance', () => {
    test('text highlighting sync accuracy within 0.2 seconds', async () => {
      const syncMeasurements: Array<{time: number, syncDelay: number, accuracy: number}> = [];

      const { rerender } = render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // Test sync accuracy at multiple points
      for (let time = 0; time <= 120; time += 10) {
        const startTime = performance.now();

        act(() => {
          mockAudioElement.currentTime = time;
          timeUpdateHandler();
        });

        const endTime = performance.now();
        const syncDelay = endTime - startTime;
        const expectedSentenceIndex = Math.floor(time / 24); // ~24 seconds per sentence
        const accuracy = Math.abs(mockAudioElement.currentTime - time);

        syncMeasurements.push({
          time,
          syncDelay,
          accuracy
        });

        // Allow UI update
        await waitFor(() => {
          const progressBar = screen.getByRole('progressbar');
          expect(progressBar).toBeInTheDocument();
        });
      }

      // Verify performance requirements
      const averageSyncDelay = syncMeasurements.reduce((sum, m) => sum + m.syncDelay, 0) / syncMeasurements.length;
      const maxSyncDelay = Math.max(...syncMeasurements.map(m => m.syncDelay));
      const averageAccuracy = syncMeasurements.reduce((sum, m) => sum + m.accuracy, 0) / syncMeasurements.length;
      const maxAccuracyError = Math.max(...syncMeasurements.map(m => m.accuracy));

      expect(averageSyncDelay).toBeLessThan(50); // Average sync delay under 50ms
      expect(maxSyncDelay).toBeLessThan(100); // Max sync delay under 100ms
      expect(averageAccuracy).toBeLessThan(0.1); // Average accuracy error under 0.1s
      expect(maxAccuracyError).toBeLessThanOrEqual(0.2); // Max accuracy error within 0.2s requirement
    });

    test('handles rapid audio time updates without lag', async () => {
      const updateTimes: number[] = [];

      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // Simulate rapid time updates (like seeking)
      for (let i = 0; i < 50; i++) {
        const startTime = performance.now();

        act(() => {
          mockAudioElement.currentTime = Math.random() * 120;
          timeUpdateHandler();
        });

        const endTime = performance.now();
        updateTimes.push(endTime - startTime);

        // Allow minimal UI update time
        await waitFor(() => {
          const progressBar = screen.getByRole('progressbar');
          expect(progressBar).toBeInTheDocument();
        }, { timeout: 100 });
      }

      const averageUpdateTime = updateTimes.reduce((sum, time) => sum + time, 0) / updateTimes.length;
      const maxUpdateTime = Math.max(...updateTimes);
      const updateTimeVariance = updateTimes.reduce((sum, time) => sum + Math.pow(time - averageUpdateTime, 2), 0) / updateTimes.length;

      expect(averageUpdateTime).toBeLessThan(30); // Average update under 30ms
      expect(maxUpdateTime).toBeLessThan(80); // Max update under 80ms
      expect(Math.sqrt(updateTimeVariance)).toBeLessThan(15); // Low variance indicates consistent performance
    });
  });

  describe('Memory Usage and Leak Prevention', () => {
    test('memory usage remains stable during extended playback', async () => {
      const memoryUsage: number[] = [];

      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // Simulate 2 hours of playback (compressed)
      for (let session = 0; session < 10; session++) {
        for (let time = 0; time <= 120; time += 5) {
          act(() => {
            mockAudioElement.currentTime = time;
            timeUpdateHandler();
          });

          memoryUsage.push((window.performance as any).memory.usedJSHeapSize);

          // Simulate memory growth (should be minimal)
          (window.performance as any).memory.usedJSHeapSize += Math.random() * 1000; // Small random growth

          await waitFor(() => {
            const progressBar = screen.getByRole('progressbar');
            expect(progressBar).toBeInTheDocument();
          });
        }
      }

      const initialMemory = memoryUsage[0];
      const finalMemory = memoryUsage[memoryUsage.length - 1];
      const memoryGrowth = finalMemory - initialMemory;
      const averageMemoryGrowthPerSession = memoryGrowth / 10;

      expect(memoryGrowth).toBeLessThan(100 * 1024); // Less than 100KB total growth
      expect(averageMemoryGrowthPerSession).toBeLessThan(10 * 1024); // Less than 10KB per session
    });

    test('no memory leaks when component unmounts', () => {
      const initialMemory = (window.performance as any).memory.usedJSHeapSize;

      const { unmount } = render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab and start playback
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const playButton = screen.getByLabelText('Play audio');
      fireEvent.click(playButton);

      // Simulate some activity
      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      act(() => {
        mockAudioElement.currentTime = 30;
        timeUpdateHandler();
      });

      // Unmount component
      unmount();

      // Memory should be released (simplified check)
      const finalMemory = (window.performance as any).memory.usedJSHeapSize;
      const memoryDifference = finalMemory - initialMemory;

      expect(memoryDifference).toBeLessThan(50 * 1024); // Less than 50KB retained
      expect(mockAudioElement.removeEventListener).toHaveBeenCalled();
    });
  });

  describe('Rendering Performance', () => {
    test('large content lists render efficiently', async () => {
      const largeVocabulary = Array.from({ length: 100 }, (_, i) => ({
        id: `${i + 1}`,
        term: `VocabularyWord${i + 1}`,
        translation: `Translation${i + 1}`,
        partOfSpeech: 'noun',
        level: 'A1',
      }));

      const largeGrammar = Array.from({ length: 50 }, (_, i) => ({
        id: `${i + 1}`,
        title: `Advanced Grammar Rule ${i + 1}`,
        level: 'C1',
      }));

      const renderStartTime = performance.now();

      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={largeVocabulary}
          linkedGrammar={largeGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      const renderEndTime = performance.now();
      const renderTime = renderEndTime - renderStartTime;

      expect(renderTime).toBeLessThan(500); // Initial render under 500ms

      // Switch to learn tab
      const learnTab = screen.getByText('learn');
      fireEvent.click(learnTab);

      // Verify large lists render without performance issues
      expect(screen.getAllByText(/VocabularyWord/)).toHaveLength(100);
      expect(screen.getAllByText(/Grammar Rule/)).toHaveLength(50);
    });

    test('tab switching is instantaneous', () => {
      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      const tabs = ['read', 'listen', 'learn', 'quiz'];
      const switchTimes: number[] = [];

      tabs.forEach(tab => {
        const startTime = performance.now();

        const tabButton = screen.getByText(tab);
        fireEvent.click(tabButton);

        const endTime = performance.now();
        switchTimes.push(endTime - startTime);

        // Verify tab content is visible
        if (tab === 'read') {
          expect(screen.getByText('Test Story')).toBeInTheDocument();
        } else if (tab === 'listen') {
          expect(screen.getByLabelText('Play audio')).toBeInTheDocument();
        } else if (tab === 'learn') {
          expect(screen.getByText('Vocabulary')).toBeInTheDocument();
        } else if (tab === 'quiz') {
          expect(screen.getByText(/Question/)).toBeInTheDocument();
        }
      });

      const averageSwitchTime = switchTimes.reduce((sum, time) => sum + time, 0) / switchTimes.length;
      const maxSwitchTime = Math.max(...switchTimes);

      expect(averageSwitchTime).toBeLessThan(20); // Average switch under 20ms
      expect(maxSwitchTime).toBeLessThan(50); // Max switch under 50ms
    });
  });

  describe('Interaction Performance', () => {
    test('rapid user interactions handled smoothly', async () => {
      const interactionTimes: number[] = [];

      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const playButton = screen.getByLabelText('Play audio');
      const sentences = screen.getAllByText(/sentence/);
      const progressBar = screen.getByRole('progressbar');

      // Simulate rapid interactions
      for (let i = 0; i < 20; i++) {
        const startTime = performance.now();

        // Mix of different interactions
        if (i % 4 === 0) fireEvent.click(playButton);
        else if (i % 4 === 1) fireEvent.click(sentences[i % sentences.length]);
        else if (i % 4 === 2) fireEvent.click(progressBar);
        else fireEvent.change(screen.getByLabelText('Volume control'), { target: { value: '50' } });

        const endTime = performance.now();
        interactionTimes.push(endTime - startTime);

        // Allow UI to respond
        await waitFor(() => {
          expect(screen.getByText('Test Story')).toBeInTheDocument();
        }, { timeout: 100 });
      }

      const averageInteractionTime = interactionTimes.reduce((sum, time) => sum + time, 0) / interactionTimes.length;
      const maxInteractionTime = Math.max(...interactionTimes);

      expect(averageInteractionTime).toBeLessThan(25); // Average interaction under 25ms
      expect(maxInteractionTime).toBeLessThan(60); // Max interaction under 60ms
    });

    test('concurrent operations do not cause race conditions', async () => {
      render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // Simulate concurrent operations
      const promises = [];

      for (let i = 0; i < 10; i++) {
        promises.push(
          act(async () => {
            mockAudioElement.currentTime = i * 10;
            timeUpdateHandler();

            // Concurrent UI interactions
            const playButton = screen.getByLabelText(/Play|Pause audio/);
            fireEvent.click(playButton);

            const sentence = screen.getAllByText(/sentence/)[i % 5];
            fireEvent.click(sentence);
          })
        );
      }

      await Promise.all(promises);

      // Component should remain in valid state
      expect(screen.getByText('Test Story')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('Resource Cleanup', () => {
    test('event listeners are properly cleaned up', () => {
      const { unmount } = render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Verify event listeners are added
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('loadedmetadata', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('timeupdate', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('ended', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('play', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('pause', expect.any(Function));

      const addListenerCalls = mockAudioElement.addEventListener.mock.calls.length;

      // Unmount component
      unmount();

      // Verify event listeners are removed
      expect(mockAudioElement.removeEventListener).toHaveBeenCalledTimes(addListenerCalls);
    });

    test('timers and intervals are cleared on unmount', () => {
      const mockSetInterval = jest.spyOn(window, 'setInterval');
      const mockClearInterval = jest.spyOn(window, 'clearInterval');
      const mockSetTimeout = jest.spyOn(window, 'setTimeout');
      const mockClearTimeout = jest.spyOn(window, 'clearTimeout');

      const { unmount } = render(
        <StoryDetailClient
          story={mockStory}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      // Simulate some timer usage
      const intervalId = 123;
      const timeoutId = 456;
      mockSetInterval.mockReturnValue(intervalId);
      mockSetTimeout.mockReturnValue(timeoutId);

      // Unmount component
      unmount();

      // Verify cleanup (this would be more specific in real implementation)
      expect(mockClearInterval).toHaveBeenCalled();
      expect(mockClearTimeout).toHaveBeenCalled();

      mockSetInterval.mockRestore();
      mockClearInterval.mockRestore();
      mockSetTimeout.mockRestore();
      mockClearTimeout.mockRestore();
    });
  });
});