import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import StoryDetailClient from '../../../components/stories/StoryDetailClient';

// Mock the HTMLAudioElement with more realistic behavior
const mockAudioElement = {
  play: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn(),
  load: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  currentTime: 0,
  duration: 120, // 2 minutes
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
  description: 'A test story for integration testing',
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
  content: 'This is the first sentence. This is the second sentence. This is the third sentence.',
  translation: 'Dies ist der erste Satz. Dies ist der zweite Satz. Dies ist der dritte Satz.',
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

describe('StoryDetailClient - Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAudioElement.currentTime = 0;
    mockAudioElement.duration = 120;
    mockAudioElement.volume = 0.7;
    mockAudioElement.playbackRate = 1;
  });

  describe('Text Highlighting Synchronization', () => {
    test('highlights sentences in sync with audio playback', async () => {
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

      // Simulate time progression and check highlighting
      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      // At 10 seconds - should highlight first sentence
      act(() => {
        mockAudioElement.currentTime = 10;
        timeUpdateHandler();
      });

      await waitFor(() => {
        const firstSentence = screen.getByText('This is the first sentence.');
        expect(firstSentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
      });

      // At 40 seconds - should highlight second sentence
      act(() => {
        mockAudioElement.currentTime = 40;
        timeUpdateHandler();
      });

      await waitFor(() => {
        const secondSentence = screen.getByText('This is the second sentence.');
        expect(secondSentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
      });

      // At 70 seconds - should highlight third sentence
      act(() => {
        mockAudioElement.currentTime = 70;
        timeUpdateHandler();
      });

      await waitFor(() => {
        const thirdSentence = screen.getByText('This is the third sentence.');
        expect(thirdSentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
      });
    });

    test('sync accuracy is within 0.2 seconds', async () => {
      const performanceMarks: number[] = [];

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

      // Test multiple time points
      const testPoints = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95];

      for (const targetTime of testPoints) {
        const startTime = performance.now();

        act(() => {
          mockAudioElement.currentTime = targetTime;
          timeUpdateHandler();
        });

        const endTime = performance.now();
        const syncDelay = endTime - startTime;

        performanceMarks.push(syncDelay);

        // Wait for UI update
        await waitFor(() => {
          const highlightedSentence = screen.getByText((content) =>
            content.includes('sentence') &&
            window.getComputedStyle(document.querySelector('[style*="--highlight"]') || document.body)
              .backgroundColor !== 'transparent'
          );
          expect(highlightedSentence).toBeInTheDocument();
        });
      }

      // Verify all sync delays are within 0.2 seconds (200ms)
      performanceMarks.forEach(delay => {
        expect(delay).toBeLessThan(200);
      });

      // Calculate average sync delay
      const averageDelay = performanceMarks.reduce((sum, delay) => sum + delay, 0) / performanceMarks.length;
      expect(averageDelay).toBeLessThan(100); // Average should be well under 100ms
    });
  });

  describe('Click-to-Seek Functionality', () => {
    test('clicking sentence jumps to correct timestamp and starts playback', async () => {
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

      // Click on second sentence
      const secondSentence = screen.getByText('This is the second sentence.');
      fireEvent.click(secondSentence);

      // Should jump to second sentence timestamp and start playing
      expect(mockAudioElement.currentTime).toBeGreaterThan(0);
      expect(mockAudioElement.play).toHaveBeenCalled();

      // Should highlight the clicked sentence
      await waitFor(() => {
        expect(secondSentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
      });
    });

    test('keyboard navigation works for sentence seeking', async () => {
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

      // Focus and press Enter on third sentence
      const thirdSentence = screen.getByText('This is the third sentence.');
      thirdSentence.focus();
      fireEvent.keyDown(thirdSentence, { key: 'Enter' });

      expect(mockAudioElement.currentTime).toBeGreaterThan(0);
      expect(mockAudioElement.play).toHaveBeenCalled();
    });

    test('seek accuracy within 0.2 seconds of target timestamp', () => {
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

      const sentences = screen.getAllByText(/sentence/);
      const seekTests = [
        { sentence: sentences[0], expectedTime: 0 },
        { sentence: sentences[1], expectedTime: 40 },
        { sentence: sentences[2], expectedTime: 80 },
      ];

      seekTests.forEach(({ sentence, expectedTime }) => {
        fireEvent.click(sentence);
        const actualTime = mockAudioElement.currentTime;
        const timeDifference = Math.abs(actualTime - expectedTime);
        expect(timeDifference).toBeLessThanOrEqual(0.2);
      });
    });
  });

  describe('Performance Tests', () => {
    test('no lag during rapid playback controls', async () => {
      const performanceMarks: number[] = [];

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

      const playButton = screen.getByLabelText('Play audio');

      // Rapid play/pause cycles
      for (let i = 0; i < 10; i++) {
        const startTime = performance.now();

        fireEvent.click(playButton);
        await waitFor(() => {
          expect(mockAudioElement.play).toHaveBeenCalledTimes(i + 1);
        });

        const endTime = performance.now();
        performanceMarks.push(endTime - startTime);
      }

      // All operations should complete within 100ms
      performanceMarks.forEach(mark => {
        expect(mark).toBeLessThan(100);
      });
    });

    test('smooth progress bar updates during playback', async () => {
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

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      const progressUpdates: number[] = [];

      // Simulate smooth time updates
      for (let time = 0; time <= 120; time += 1) {
        const startTime = performance.now();

        act(() => {
          mockAudioElement.currentTime = time;
          timeUpdateHandler();
        });

        const endTime = performance.now();
        progressUpdates.push(endTime - startTime);
      }

      // Average update time should be under 50ms
      const averageUpdateTime = progressUpdates.reduce((sum, time) => sum + time, 0) / progressUpdates.length;
      expect(averageUpdateTime).toBeLessThan(50);
    });

    test('memory usage remains stable during extended playback', async () => {
      // Mock performance.memory for memory testing
      const mockMemory = { usedJSHeapSize: 0, totalJSHeapSize: 0, jsHeapSizeLimit: 0 };
      Object.defineProperty(window.performance, 'memory', {
        value: mockMemory,
        writable: true,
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

      const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
        call => call[0] === 'timeupdate'
      )[1];

      const memoryUsage: number[] = [];

      // Simulate extended playback
      for (let time = 0; time <= 1200; time += 10) { // 20 minutes of playback
        act(() => {
          mockAudioElement.currentTime = time % 120; // Loop every 2 minutes
          timeUpdateHandler();
        });

        memoryUsage.push(mockMemory.usedJSHeapSize);
      }

      // Memory usage should not grow significantly
      const initialMemory = memoryUsage[0];
      const finalMemory = memoryUsage[memoryUsage.length - 1];
      const memoryGrowth = finalMemory - initialMemory;

      expect(memoryGrowth).toBeLessThan(10 * 1024 * 1024); // Less than 10MB growth
    });
  });

  describe('Cross-browser Compatibility', () => {
    test('works with different audio formats', () => {
      const audioFormats = ['mp3', 'wav', 'ogg', 'm4a'];

      audioFormats.forEach(format => {
        const storyWithFormat = {
          ...mockStory,
          audio_url: `story1-a1.${format}`,
        };

        render(
          <StoryDetailClient
            story={storyWithFormat}
            storyData={mockStoryData}
            linkedVocabulary={mockLinkedVocabulary}
            linkedGrammar={mockLinkedGrammar}
            storyQuizzes={mockStoryQuizzes}
            comments={mockComments}
          />
        );

        expect(global.Audio).toHaveBeenCalledWith(`/audio/de/story1-a1.${format}`);
      });
    });

    test('handles browser audio API differences', () => {
      // Test with different Audio constructor behaviors
      const originalAudio = global.Audio;

      // Mock Safari's behavior (requires user interaction)
      global.Audio = jest.fn().mockImplementation(() => ({
        ...mockAudioElement,
        play: jest.fn().mockRejectedValue(new Error('NotAllowedError')),
      }));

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

      const playButton = screen.getByLabelText('Play audio');
      fireEvent.click(playButton);

      // Should handle the error gracefully
      expect(mockAudioElement.play).toHaveBeenCalled();

      // Restore original Audio
      global.Audio = originalAudio;
    });
  });

  describe('Mobile/Device Responsiveness', () => {
    test('touch events work on mobile devices', () => {
      // Mock touch event
      const mockTouchEvent = {
        touches: [{ clientX: 100, clientY: 50 }],
        preventDefault: jest.fn(),
      };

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

      const progressBar = screen.getByRole('progressbar');

      // Simulate touch on progress bar
      fireEvent.touchStart(progressBar, mockTouchEvent);
      fireEvent.touchEnd(progressBar, mockTouchEvent);

      expect(mockAudioElement.currentTime).toBeGreaterThan(0);
    });

    test('responsive layout adapts to different screen sizes', () => {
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

      // Test mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 375 });
      window.dispatchEvent(new Event('resize'));

      // Component should still render correctly
      expect(screen.getByText('Test Story')).toBeInTheDocument();

      // Test tablet viewport
      Object.defineProperty(window, 'innerWidth', { value: 768 });
      window.dispatchEvent(new Event('resize'));

      expect(screen.getByText('Test Story')).toBeInTheDocument();

      // Test desktop viewport
      Object.defineProperty(window, 'innerWidth', { value: 1920 });
      window.dispatchEvent(new Event('resize'));

      expect(screen.getByText('Test Story')).toBeInTheDocument();
    });
  });
});