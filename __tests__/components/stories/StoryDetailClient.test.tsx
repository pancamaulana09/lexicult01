import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import StoryDetailClient from '../../../components/stories/StoryDetailClient';

// Mock the HTMLAudioElement
const mockAudioElement = {
  play: jest.fn().mockResolvedValue(undefined),
  pause: jest.fn(),
  load: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  currentTime: 0,
  duration: 100,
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
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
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
  description: 'A test story',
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
  content: 'This is a test story content. It has multiple sentences.',
  translation: 'Dies ist ein Test-Story-Inhalt. Er hat mehrere Sätze.',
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

describe('StoryDetailClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock audio element properties
    mockAudioElement.currentTime = 0;
    mockAudioElement.duration = 100;
    mockAudioElement.volume = 0.7;
    mockAudioElement.playbackRate = 1;
  });

  describe('Audio Loading', () => {
    test('loads audio correctly from /public/audio/de/ directory', () => {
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

      expect(global.Audio).toHaveBeenCalledWith('/audio/de/story1-a1.mp3');
    });

    test('handles missing audio file gracefully', () => {
      const storyWithoutAudio = { ...mockStory, audio_url: null };

      render(
        <StoryDetailClient
          story={storyWithoutAudio}
          storyData={mockStoryData}
          linkedVocabulary={mockLinkedVocabulary}
          linkedGrammar={mockLinkedGrammar}
          storyQuizzes={mockStoryQuizzes}
          comments={mockComments}
        />
      );

      expect(global.Audio).not.toHaveBeenCalled();
    });

    test('sets up audio event listeners correctly', () => {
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

      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('loadedmetadata', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('timeupdate', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('ended', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('play', expect.any(Function));
      expect(mockAudioElement.addEventListener).toHaveBeenCalledWith('pause', expect.any(Function));
    });
  });

  describe('Playback Controls', () => {
    test('play/pause button toggles playback state', async () => {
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

      // Initial state should be paused
      expect(playButton).toBeInTheDocument();

      // Click to play
      fireEvent.click(playButton);
      expect(mockAudioElement.play).toHaveBeenCalled();

      // Simulate play event
      act(() => {
        const playHandler = mockAudioElement.addEventListener.mock.calls.find(
          call => call[0] === 'play'
        )[1];
        playHandler();
      });

      await waitFor(() => {
        expect(screen.getByLabelText('Pause audio')).toBeInTheDocument();
      });

      // Click to pause
      const pauseButton = screen.getByLabelText('Pause audio');
      fireEvent.click(pauseButton);
      expect(mockAudioElement.pause).toHaveBeenCalled();
    });

    test('progress bar shows current playback position', () => {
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

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toBeInTheDocument();
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    test('volume control updates audio volume', () => {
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

      const volumeSlider = screen.getByLabelText('Volume control');
      expect(volumeSlider).toBeInTheDocument();

      fireEvent.change(volumeSlider, { target: { value: '50' } });
      expect(mockAudioElement.volume).toBe(0.5);
    });

    test('playback speed controls work correctly', () => {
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

      const speedButton = screen.getByText('1.25x');
      fireEvent.click(speedButton);

      expect(mockAudioElement.playbackRate).toBe(1.25);
    });

    test('skip forward/backward buttons work', () => {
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

      const skipBackButton = screen.getByLabelText('Skip backward 10 seconds');
      const skipForwardButton = screen.getByLabelText('Skip forward 10 seconds');

      fireEvent.click(skipBackButton);
      expect(mockAudioElement.currentTime).toBe(0); // Should not go below 0

      mockAudioElement.currentTime = 50;
      fireEvent.click(skipForwardButton);
      expect(mockAudioElement.currentTime).toBe(60);
    });
  });

  describe('Text Highlighting Synchronization', () => {
    test('highlights current sentence during playback', async () => {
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

      // Simulate timeupdate event at 10 seconds
      act(() => {
        mockAudioElement.currentTime = 10;
        const timeUpdateHandler = mockAudioElement.addEventListener.mock.calls.find(
          call => call[0] === 'timeupdate'
        )[1];
        timeUpdateHandler();
      });

      // Check if sentence highlighting is applied
      const highlightedSentence = screen.getByText(/This is a test story content/);
      expect(highlightedSentence).toBeInTheDocument();
    });

    test('click-to-seek jumps to correct sentence timestamp', () => {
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

      const firstSentence = screen.getByText(/This is a test story content/);
      fireEvent.click(firstSentence);

      expect(mockAudioElement.currentTime).toBe(0);
      expect(mockAudioElement.play).toHaveBeenCalled();
    });
  });

  describe('Accessibility Features', () => {
    test('includes proper ARIA labels for controls', () => {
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

      expect(screen.getByLabelText('Play audio')).toBeInTheDocument();
      expect(screen.getByLabelText('Volume control')).toBeInTheDocument();
      expect(screen.getByLabelText('Skip backward 10 seconds')).toBeInTheDocument();
      expect(screen.getByLabelText('Skip forward 10 seconds')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    test('supports keyboard navigation for sentence clicking', () => {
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

      const firstSentence = screen.getByText(/This is a test story content/);
      expect(firstSentence).toHaveAttribute('tabIndex', '0');

      fireEvent.keyDown(firstSentence, { key: 'Enter' });
      expect(mockAudioElement.currentTime).toBe(0);
    });
  });

  describe('Reduced Motion Preferences', () => {
    test('respects prefers-reduced-motion setting', () => {
      // Mock reduced motion preference
      window.matchMedia = jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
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
      expect(playButton).not.toHaveClass('transform');
    });
  });

  describe('Theme Consistency', () => {
    test('uses CSS variables for theming', () => {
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

      // Check if CSS variables are used in styles
      const container = screen.getByText('Test Story').closest('div');
      expect(container).toHaveStyle({ backgroundColor: 'var(--background)' });
    });

    test('highlight uses --highlight CSS variable', () => {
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

      const sentence = screen.getByText(/This is a test story content/);
      expect(sentence).toHaveStyle({ backgroundColor: 'var(--highlight)' });
    });
  });

  describe('Error Handling', () => {
    test('handles audio loading errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Mock audio load failure
      mockAudioElement.addEventListener.mockImplementation((event, handler) => {
        if (event === 'error') {
          handler();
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

      // Should not crash and should log error
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});