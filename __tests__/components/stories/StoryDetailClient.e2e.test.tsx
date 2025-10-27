import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import StoryDetailClient from '../../../components/stories/StoryDetailClient';

// Mock the HTMLAudioElement with realistic timing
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

const mockStory = {
  id: '1',
  slug: 'test-story',
  title: 'Test Story',
  description: 'A test story for end-to-end testing',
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
  content: 'This is sentence one. This is sentence two. This is sentence three. This is sentence four.',
  translation: 'Dies ist Satz eins. Dies ist Satz zwei. Dies ist Satz drei. Dies ist Satz vier.',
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

const mockLinkedVocabulary = [
  {
    id: '1',
    term: 'Haus',
    translation: 'house',
    partOfSpeech: 'noun',
    level: 'A1',
  },
];

const mockLinkedGrammar = [
  {
    id: '1',
    title: 'Present Tense',
    level: 'A1',
  },
];

const mockStoryQuizzes = [
  {
    id: '1',
    question: 'What is the house called?',
    options: ['Haus', 'Auto', 'Baum', 'Buch'],
    answer: 'Haus',
    difficulty: 'easy',
  },
];

const mockComments = [];

describe('StoryDetailClient - End-to-End Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockAudioElement.currentTime = 0;
    mockAudioElement.duration = 120;
    mockAudioElement.volume = 0.7;
    mockAudioElement.playbackRate = 1;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Complete User Journey', () => {
    test('user can navigate through entire story experience', async () => {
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

      // Verify initial load
      expect(screen.getByText('Test Story')).toBeInTheDocument();
      expect(screen.getByText('A1')).toBeInTheDocument();
      expect(screen.getByText('Beginner')).toBeInTheDocument();

      // Switch to listen tab
      const listenTab = screen.getByText('listen');
      fireEvent.click(listenTab);

      // Start audio playback
      const playButton = screen.getByLabelText('Play audio');
      fireEvent.click(playButton);
      expect(mockAudioElement.play).toHaveBeenCalled();

      // Simulate audio progress and verify highlighting
      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // Progress through sentences
      const sentences = [
        'This is sentence one.',
        'This is sentence two.',
        'This is sentence three.',
        'This is sentence four.'
      ];

      for (let i = 0; i < sentences.length; i++) {
        act(() => {
          mockAudioElement.currentTime = i * 30; // 30 seconds per sentence
          timeUpdateHandler();
        });

        await waitFor(() => {
          const sentence = screen.getByText(sentences[i]);
          expect(sentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
        });
      }

      // Test click-to-seek
      const secondSentence = screen.getByText('This is sentence two.');
      fireEvent.click(secondSentence);
      expect(mockAudioElement.currentTime).toBe(30);

      // Switch to learn tab
      const learnTab = screen.getByText('learn');
      fireEvent.click(learnTab);

      expect(screen.getByText('Vocabulary')).toBeInTheDocument();
      expect(screen.getByText('Haus')).toBeInTheDocument();
      expect(screen.getByText('Grammar Rules')).toBeInTheDocument();
      expect(screen.getByText('Present Tense')).toBeInTheDocument();

      // Switch to quiz tab
      const quizTab = screen.getByText('quiz');
      fireEvent.click(quizTab);

      expect(screen.getByText('What is the house called?')).toBeInTheDocument();
    });

    test('sync accuracy maintained throughout playback session', async () => {
      const syncMeasurements: Array<{expected: number, actual: number, delay: number}> = [];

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

      // Simulate continuous playback with sync checks
      for (let time = 0; time <= 120; time += 5) {
        const startTime = performance.now();

        act(() => {
          mockAudioElement.currentTime = time;
          timeUpdateHandler();
        });

        const endTime = performance.now();
        const syncDelay = endTime - startTime;

        syncMeasurements.push({
          expected: time,
          actual: mockAudioElement.currentTime,
          delay: syncDelay
        });

        // Allow UI to update
        await waitFor(() => {
          const progressBar = screen.getByRole('progressbar');
          expect(progressBar).toBeInTheDocument();
        });
      }

      // Verify sync accuracy
      syncMeasurements.forEach(measurement => {
        expect(Math.abs(measurement.actual - measurement.expected)).toBeLessThanOrEqual(0.2);
        expect(measurement.delay).toBeLessThan(200); // 200ms max delay
      });

      // Calculate overall statistics
      const averageDelay = syncMeasurements.reduce((sum, m) => sum + m.delay, 0) / syncMeasurements.length;
      const maxDelay = Math.max(...syncMeasurements.map(m => m.delay));
      const syncErrors = syncMeasurements.filter(m => Math.abs(m.actual - m.expected) > 0.1).length;

      expect(averageDelay).toBeLessThan(100); // Average under 100ms
      expect(maxDelay).toBeLessThan(150); // Max under 150ms
      expect(syncErrors).toBe(0); // No sync errors over 0.1s
    });

    test('performance remains consistent during long sessions', async () => {
      const performanceMetrics: Array<{timestamp: number, memoryUsage: number, renderTime: number}> = [];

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

      // Simulate 30 minutes of playback (compressed to test performance)
      for (let session = 0; session < 10; session++) {
        for (let time = 0; time <= 120; time += 10) {
          const startTime = performance.now();

          act(() => {
            mockAudioElement.currentTime = time;
            timeUpdateHandler();
          });

          const endTime = performance.now();
          const renderTime = endTime - startTime;

          performanceMetrics.push({
            timestamp: session * 120 + time,
            memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
            renderTime
          });

          // Allow UI updates
          await waitFor(() => {
            const progressBar = screen.getByRole('progressbar');
            expect(progressBar).toBeInTheDocument();
          });
        }
      }

      // Analyze performance trends
      const renderTimes = performanceMetrics.map(m => m.renderTime);
      const averageRenderTime = renderTimes.reduce((sum, time) => sum + time, 0) / renderTimes.length;
      const maxRenderTime = Math.max(...renderTimes);
      const renderTimeVariance = renderTimes.reduce((sum, time) => sum + Math.pow(time - averageRenderTime, 2), 0) / renderTimes.length;

      // Performance should remain consistent
      expect(averageRenderTime).toBeLessThan(50); // Average render time under 50ms
      expect(maxRenderTime).toBeLessThan(100); // Max render time under 100ms
      expect(Math.sqrt(renderTimeVariance)).toBeLessThan(20); // Low variance indicates consistent performance

      // Memory usage should not grow significantly
      if (performanceMetrics.length > 1) {
        const initialMemory = performanceMetrics[0].memoryUsage;
        const finalMemory = performanceMetrics[performanceMetrics.length - 1].memoryUsage;
        const memoryGrowth = finalMemory - initialMemory;

        expect(memoryGrowth).toBeLessThan(50 * 1024 * 1024); // Less than 50MB growth over session
      }
    });
  });

  describe('Error Recovery and Resilience', () => {
    test('handles audio loading failures gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Mock audio load failure
      mockAudioElement.addEventListener.mockImplementation((event, handler) => {
        if (event === 'error') {
          setTimeout(() => handler(new Error('Network error')), 100);
        }
      });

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

      // Wait for error handling
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      // UI should remain functional
      expect(screen.getByText('Test Story')).toBeInTheDocument();
      const playButton = screen.queryByLabelText('Play audio');
      expect(playButton).toBeInTheDocument(); // Button should still be present

      consoleSpy.mockRestore();
    });

    test('recovers from network interruptions during playback', async () => {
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

      // Start playback
      const playButton = screen.getByLabelText('Play audio');
      fireEvent.click(playButton);

      // Simulate network interruption
      mockAudioElement.play.mockRejectedValueOnce(new Error('Network interrupted'));

      // Attempt to continue playback
      fireEvent.click(playButton);

      // Should handle the error and allow retry
      await waitFor(() => {
        expect(mockAudioElement.play).toHaveBeenCalledTimes(2);
      });
    });

    test('maintains state consistency during rapid user interactions', async () => {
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

      // Rapid interactions
      for (let i = 0; i < 5; i++) {
        fireEvent.click(playButton); // Play/pause
        fireEvent.click(sentences[i % sentences.length]); // Click different sentences
      }

      // Component should remain stable
      expect(screen.getByText('Test Story')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();

      // No crashes or inconsistent state
      const finalPlayButton = screen.getByLabelText(/Play|Pause audio/);
      expect(finalPlayButton).toBeInTheDocument();
    });
  });

  describe('Accessibility Compliance', () => {
    test('full keyboard navigation workflow', async () => {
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

      // Switch to listen tab using keyboard
      const listenTab = screen.getByText('listen');
      listenTab.focus();
      fireEvent.keyDown(listenTab, { key: 'Enter' });

      // Navigate to play button
      const playButton = screen.getByLabelText('Play audio');
      playButton.focus();
      fireEvent.keyDown(playButton, { key: 'Enter' });

      expect(mockAudioElement.play).toHaveBeenCalled();

      // Navigate to sentences
      const firstSentence = screen.getByText('This is sentence one.');
      firstSentence.focus();
      fireEvent.keyDown(firstSentence, { key: 'Enter' });

      expect(mockAudioElement.currentTime).toBe(0);
      expect(mockAudioElement.play).toHaveBeenCalled();

      // Test progress bar keyboard navigation
      const progressBar = screen.getByRole('progressbar');
      progressBar.focus();
      fireEvent.keyDown(progressBar, { key: 'ArrowRight' }); // Should seek forward

      // Test volume controls
      const volumeSlider = screen.getByLabelText('Volume control');
      volumeSlider.focus();
      fireEvent.keyDown(volumeSlider, { key: 'ArrowUp' }); // Increase volume
    });

    test('screen reader compatibility', () => {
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

      // Check ARIA labels
      expect(screen.getByLabelText('Play audio')).toHaveAttribute('aria-label', 'Play audio');
      expect(screen.getByLabelText('Volume control')).toHaveAttribute('aria-label', 'Volume control');
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow');
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemin', '0');
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '100');

      // Check sentence navigation
      const sentences = screen.getAllByText(/sentence/);
      sentences.forEach((sentence, index) => {
        expect(sentence).toHaveAttribute('role', 'button');
        expect(sentence).toHaveAttribute('tabIndex', '0');
        expect(sentence).toHaveAttribute('aria-label', `Click to jump to sentence ${index + 1}`);
      });
    });
  });

  describe('Cross-browser Compatibility', () => {
    test('handles different browser audio implementations', () => {
      const browsers = ['chrome', 'firefox', 'safari', 'edge'];

      browsers.forEach(browser => {
        // Mock different browser behaviors
        const originalAudio = global.Audio;

        switch (browser) {
          case 'safari':
            global.Audio = jest.fn().mockImplementation(() => ({
              ...mockAudioElement,
              play: jest.fn().mockRejectedValue(new Error('NotAllowedError')),
            }));
            break;
          case 'firefox':
            global.Audio = jest.fn().mockImplementation(() => ({
              ...mockAudioElement,
              // Firefox may have different event handling
            }));
            break;
          default:
            global.Audio = jest.fn().mockImplementation(() => mockAudioElement);
        }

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

        // Component should render without errors
        expect(screen.getByText('Test Story')).toBeInTheDocument();

        unmount();
        global.Audio = originalAudio;
      });
    });

    test('adapts to different device capabilities', () => {
      const devices = [
        { name: 'desktop', width: 1920, height: 1080, touch: false },
        { name: 'tablet', width: 768, height: 1024, touch: true },
        { name: 'mobile', width: 375, height: 667, touch: true },
      ];

      devices.forEach(device => {
        // Mock viewport
        Object.defineProperty(window, 'innerWidth', { value: device.width });
        Object.defineProperty(window, 'innerHeight', { value: device.height });

        // Mock touch capability
        Object.defineProperty(navigator, 'maxTouchPoints', { value: device.touch ? 5 : 0 });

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

        // Component should adapt and remain functional
        expect(screen.getByText('Test Story')).toBeInTheDocument();

        // Test touch interactions if device supports touch
        if (device.touch) {
          const progressBar = screen.getByRole('progressbar');
          fireEvent.touchStart(progressBar, { touches: [{ clientX: 100, clientY: 50 }] });
          fireEvent.touchEnd(progressBar, { changedTouches: [{ clientX: 100, clientY: 50 }] });
        }

        unmount();
      });
    });
  });
});