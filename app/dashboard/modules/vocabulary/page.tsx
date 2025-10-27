// Server wrapper + client UI in same file
import prisma from '@/lib/prisma';
import React from 'react';

// Server component: fetch real decks & vocab words and pass to client
export default async function Page() {
	// Fetch decks and words in parallel for performance
	const [decks, cards] = await Promise.all([
		prisma.vocabDeck.findMany({
			orderBy: { createdAt: 'desc' },
			take: 50,
			select: {
				id: true,
				slug: true,
				title: true,
				description: true,
				tags: true,
				languageId: true,
				createdAt: true,
				updatedAt: true,
			},
		}),
		prisma.vocabWord.findMany({
			orderBy: { createdAt: 'desc' },
			take: 1000,
			select: {
				id: true,
				deckId: true,
				term: true,
				translation: true,
				definition: true,
				example: true,
				exampleTranslation: true,
				level: true,
				difficulty: true,
				category: true,
				imageUrl: true,
				phonetic: true,
				partOfSpeech: true,
				xpEarned: true,
				createdAt: true,
				updatedAt: true,
			},
		}),
	]);

	// Serialize Dates to strings to safely pass to client
	const serialize = (obj: any) =>
		JSON.parse(
			JSON.stringify(obj, (_key, val) => {
				if (val instanceof Date) return val.toISOString();
				return val;
			})
		);

	return (
		<VocabLearningAppClient
			initialDecks={serialize(decks)}
			initialCards={serialize(cards)}
		/>
	);
}

/* Client UI (keeps the interactive logic). Accepts initialDecks & initialCards props. */
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
	Search,
	BookOpen,
	TrendingUp,
	ChevronLeft,
	ChevronRight,
	RotateCw,
	Sparkles,
	Filter,
	X,
	ChevronDown,
	Volume2,
	Play,
	Pause,
	Settings,
	BarChart3,
	Trophy,
	Target,
	Zap,
	Star,
	Award,
	Bell,
	Moon,
	Sun,
	Plus,
} from 'lucide-react';
import {
	Button
} from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AnimatePresence as AP } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

// Types
interface VocabCard {
  id: string;
  deckId: string;
  term: string;
  translation: string;
  definition: string;
  example: string;
  exampleTranslation: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  category: string;
  imageUrl: string;
  phonetic: string;
  partOfSpeech: string;
  xpEarned: number;
}

interface VocabDeck {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  cardCount: number;
  completedCards: number;
  totalXp: number;
  imageUrl: string;
  color: string;
  icon: string;
}

interface Notification {
  id: string;
  type: 'achievement' | 'reminder';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
}

// Constants and theme configuration
const THEME = {
  colors: {
    primary: 'var(--color-primary)',
    secondary: 'var(--color-secondary)',
    accent: 'var(--color-accent)',
    background: 'var(--color-background)',
    foreground: 'var(--color-foreground)',
    muted: 'var(--color-muted)',
    border: 'var(--color-border)',
    card: 'var(--color-card)',
    destructive: 'var(--color-destructive)',
  },
  shadows: {
    sm: 'var(--shadow-sm)',
    md: 'var(--shadow-md)',
    lg: 'var(--shadow-lg)',
  },
  radii: {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
  }
};

// Theme variants for CEFR levels
const CEFR_THEME = {
  A1: {
    light: {
      bg: 'var(--color-chart-1)',
      text: 'var(--color-chart-1)',
      border: 'var(--color-chart-1)',
    },
    dark: {
      bg: 'var(--color-chart-1)',
      text: 'var(--color-chart-1)',
      border: 'var(--color-chart-1)',
    },
  },
  A2: {
    light: {
      bg: 'var(--color-chart-2)',
      text: 'var(--color-chart-2)',
      border: 'var(--color-chart-2)',
    },
    dark: {
      bg: 'var(--color-chart-2)',
      text: 'var(--color-chart-2)',
      border: 'var(--color-chart-2)',
    },
  },
  B1: {
    light: {
      bg: 'var(--color-chart-3)',
      text: 'var(--color-chart-3)',
      border: 'var(--color-chart-3)',
    },
    dark: {
      bg: 'var(--color-chart-3)',
      text: 'var(--color-chart-3)',
      border: 'var(--color-chart-3)',
    },
  },
  B2: {
    light: {
      bg: 'var(--color-chart-4)',
      text: 'var(--color-chart-4)',
      border: 'var(--color-chart-4)',
    },
    dark: {
      bg: 'var(--color-chart-4)',
      text: 'var(--color-chart-4)',
      border: 'var(--color-chart-4)',
    },
  },
  C1: {
    light: {
      bg: 'var(--color-chart-5)',
      text: 'var(--color-chart-5)',
      border: 'var(--color-chart-5)',
    },
    dark: {
      bg: 'var(--color-chart-5)',
      text: 'var(--color-chart-5)',
      border: 'var(--color-chart-5)',
    },
  },
  C2: {
    light: {
      bg: 'var(--color-primary)',
      text: 'var(--color-primary)',
      border: 'var(--color-primary)',
    },
    dark: {
      bg: 'var(--color-primary)',
      text: 'var(--color-primary)',
      border: 'var(--color-primary)',
    },
  },
};

// Theme variants for difficulty levels
const DIFFICULTY_THEME = {
  EASY: {
    light: {
      bg: 'var(--color-chart-1)',
      text: 'var(--color-chart-1)',
      border: 'var(--color-chart-1)',
    },
    dark: {
      bg: 'var(--color-chart-1)',
      text: 'var(--color-chart-1)',
      border: 'var(--color-chart-1)',
    },
  },
  MEDIUM: {
    light: {
      bg: 'var(--color-chart-3)',
      text: 'var(--color-chart-3)',
      border: 'var(--color-chart-3)',
    },
    dark: {
      bg: 'var(--color-chart-3)',
      text: 'var(--color-chart-3)',
      border: 'var(--color-chart-3)',
    },
  },
  HARD: {
    light: {
      bg: 'var(--color-chart-5)',
      text: 'var(--color-chart-5)',
      border: 'var(--color-chart-5)',
    },
    dark: {
      bg: 'var(--color-chart-5)',
      text: 'var(--color-chart-5)',
      border: 'var(--color-chart-5)',
    },
  },
};

// Color classes for badges
const CEFR_COLORS = {
  A1: 'border-blue-500/40 text-blue-400',
  A2: 'border-green-500/40 text-green-400',
  B1: 'border-yellow-500/40 text-yellow-400',
  B2: 'border-orange-500/40 text-orange-400',
  C1: 'border-red-500/40 text-red-400',
  C2: 'border-purple-500/40 text-purple-400',
};

const DIFFICULTY_COLORS = {
  EASY: 'border-green-500/40 text-green-400',
  MEDIUM: 'border-yellow-500/40 text-yellow-400',
  HARD: 'border-red-500/40 text-red-400',
};

// Helper functions for theme classes
const getCEFRClasses = (level: keyof typeof CEFR_THEME, isDark: boolean) => ({
  background: `bg-opacity-20 ${isDark ? 'dark:' : ''}bg-[${CEFR_THEME[level][isDark ? 'dark' : 'light'].bg}]`,
  text: `${isDark ? 'dark:' : ''}text-[${CEFR_THEME[level][isDark ? 'dark' : 'light'].text}]`,
  border: `border ${isDark ? 'dark:' : ''}border-[${CEFR_THEME[level][isDark ? 'dark' : 'light'].border}] border-opacity-30`,
});

const getDifficultyClasses = (difficulty: keyof typeof DIFFICULTY_THEME, isDark: boolean) => ({
  background: `bg-opacity-20 ${isDark ? 'dark:' : ''}bg-[${DIFFICULTY_THEME[difficulty][isDark ? 'dark' : 'light'].bg}]`,
  text: `${isDark ? 'dark:' : ''}text-[${DIFFICULTY_THEME[difficulty][isDark ? 'dark' : 'light'].text}]`,
  border: `border ${isDark ? 'dark:' : ''}border-[${DIFFICULTY_THEME[difficulty][isDark ? 'dark' : 'light'].border}] border-opacity-30`,
});

interface Props {
	initialDecks: any[];
	initialCards: any[];
}

export default function VocabLearningAppClient({ initialDecks, initialCards }: Props) {
  const { toast } = useToast();
  const [currentView, setCurrentView] = useState<'dashboard' | 'deck' | 'flashcard' | 'word-list' | 'quiz' | 'stats' | 'settings'>('dashboard');
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [mastered, setMastered] = useState(new Set<string>());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Enhanced state for advanced features
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [quizMode, setQuizMode] = useState<'multiple-choice' | 'fill-blank' | 'matching' | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizTotalQuestions, setQuizTotalQuestions] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(7);
  const [totalXp, setTotalXp] = useState(2450);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [volume, setVolume] = useState([80]);
  const [notifications, setNotifications] = useState([
    { id: '1', type: 'achievement', title: 'Streak Master!', message: '7-day learning streak achieved!', timestamp: new Date(), isRead: false },
    { id: '2', type: 'reminder', title: 'Daily Goal', message: 'Complete 10 more cards to reach your daily goal', timestamp: new Date(), isRead: false }
  ]);

  // Deck CRUD state
  const [vocabDecks, setVocabDecks] = useState(() =>
		initialDecks.map((d) => ({ ...d }))
	);
  const [vocabCards, setVocabCards] = useState(() =>
		initialCards.map((c) => ({ ...c }))
	);
  const [isCreateDeckOpen, setIsCreateDeckOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState<any>(null);
  const [newDeck, setNewDeck] = useState({
    title: '',
    description: '',
    category: '',
    level: 'A1',
    difficulty: 'EASY',
    icon: '📚',
    color: 'from-blue-500 to-cyan-500'
  });

  // Word CRUD state
  const [isAddWordOpen, setIsAddWordOpen] = useState(false);
  const [newWord, setNewWord] = useState({
    term: '',
    translation: '',
    definition: '',
    example: '',
    exampleTranslation: '',
    level: 'A1',
    difficulty: 'EASY',
    category: '',
    phonetic: '',
    partOfSpeech: 'noun'
  });

  // Filter decks
  const filteredDecks = useMemo(() => {
    return vocabDecks.filter(deck => {
      const matchesSearch = deck.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           deck.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLevel = !selectedLevel || deck.level === selectedLevel;
      const matchesDifficulty = !selectedDifficulty || deck.difficulty === selectedDifficulty;
      const matchesCategory = !selectedCategory || deck.category === selectedCategory;
      return matchesSearch && matchesLevel && matchesDifficulty && matchesCategory;
    });
  }, [vocabDecks, searchQuery, selectedLevel, selectedDifficulty, selectedCategory]);

  // Get cards for selected deck
  const deckCards = useMemo(() => {
    if (!selectedDeckId) return [];
    return vocabCards.filter(card => card.deckId === selectedDeckId);
  }, [vocabCards, selectedDeckId]);

  // Filter cards within selected deck
  const filteredCards = useMemo(() => {
    return deckCards.filter(card => {
      const matchesSearch = card.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          card.translation.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLevel = !selectedLevel || card.level === selectedLevel;
      const matchesDifficulty = !selectedDifficulty || card.difficulty === selectedDifficulty;
      const matchesCategory = !selectedCategory || card.category === selectedCategory;
      return matchesSearch && matchesLevel && matchesDifficulty && matchesCategory;
    });
  }, [deckCards, searchQuery, selectedLevel, selectedDifficulty, selectedCategory]);

  // Dashboard Stats
  const stats = {
    totalDecks: vocabDecks.length,
    totalCards: vocabCards.length,
    completedCards: mastered.size,
    completedDecks: vocabDecks.filter(deck => deck.completedCards === deck.cardCount).length,
  };

  const handleStartFlashcard = (deckId: string) => {
    setSelectedDeckId(deckId);
    setCurrentView('flashcard');
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowExample(false);
  };

  const handleViewWordList = (deckId: string) => {
    setSelectedDeckId(deckId);
    setCurrentView('word-list');
  };

  const handleCardClick = (card: any) => {
    const deckCards = vocabCards.filter(c => c.deckId === selectedDeckId);
    setCurrentCardIndex(deckCards.indexOf(card));
    setCurrentView('flashcard');
    setIsFlipped(false);
    setShowExample(false);
  };

  // Deck CRUD functions
  const createDeck = async () => {
    try {
      const body = {
        title: newDeck.title,
        description: newDeck.description,
        category: newDeck.category,
        level: newDeck.level,
        difficulty: newDeck.difficulty,
        imageUrl: newDeck.imageUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
        color: newDeck.color,
        icon: newDeck.icon,
      };

      const res = await fetch('/api/vocab/decks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Failed to create deck');

      setVocabDecks(prev => [json.data, ...prev]);
      setNewDeck({
        title: '',
        description: '',
        category: '',
        level: 'A1',
        difficulty: 'EASY',
        icon: '📚',
        color: 'from-blue-500 to-cyan-500'
      });
      setIsCreateDeckOpen(false);
      toast({ title: 'Deck Created! 🎉', description: `${json.data.title} has been added.` });
    } catch (err: any) {
      console.error('createDeck error', err);
      toast({ title: 'Create failed', description: err.message || 'Unable to create deck', variant: 'destructive' });
    }
  };

  const updateDeck = async () => {
    if (!editingDeck) return;
    try {
      const res = await fetch(`/api/vocab/decks/${editingDeck.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingDeck),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Update failed');

      setVocabDecks(prev => prev.map(deck => deck.id === editingDeck.id ? json.data : deck));
      setEditingDeck(null);
      toast({ title: 'Deck Updated! ✅', description: `${json.data.title} updated.` });
    } catch (err: any) {
      console.error('updateDeck error', err);
      toast({ title: 'Update failed', description: err.message || 'Unable to update deck', variant: 'destructive' });
    }
  };

  const deleteDeck = async (deckId: string) => {
    const deck = vocabDecks.find(d => d.id === deckId);
    if (!deck) return;
    try {
      const res = await fetch(`/api/vocab/decks/${deckId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Delete failed');

      setVocabDecks(prev => prev.filter(d => d.id !== deckId));
      setVocabCards(prev => prev.filter(c => c.deckId !== deckId));
      if (selectedDeckId === deckId) {
        setSelectedDeckId(null);
        setCurrentView('dashboard');
      }
      toast({ title: 'Deck Deleted 🗑️', description: `${deck.title} deleted.` });
    } catch (err: any) {
      console.error('deleteDeck error', err);
      toast({ title: 'Delete failed', description: err.message || 'Unable to delete deck', variant: 'destructive' });
    }
  };

  const startEditDeck = (deck: any) => {
    setEditingDeck({ ...deck });
  };

  // Word CRUD functions
  const addWord = async () => {
    if (!selectedDeckId) return;
    try {
      const body = { ...newWord, deckId: selectedDeckId };
      const res = await fetch('/api/vocab/words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Failed to add word');

      setVocabCards(prev => [json.data, ...prev]);
      setVocabDecks(prev => prev.map(deck => deck.id === selectedDeckId ? { ...deck, cardCount: (deck.cardCount || 0) + 1 } : deck));
      setNewWord({
        term: '',
        translation: '',
        definition: '',
        example: '',
        exampleTranslation: '',
        level: 'A1',
        difficulty: 'EASY',
        category: '',
        phonetic: '',
        partOfSpeech: 'noun'
      });
      setIsAddWordOpen(false);
      toast({ title: 'Word Added! 📚', description: `${json.data.term} added.` });
    } catch (err: any) {
      console.error('addWord error', err);
      toast({ title: 'Add failed', description: err.message || 'Unable to add word', variant: 'destructive' });
    }
  };

  const removeWord = async (wordId: string) => {
    if (!selectedDeckId) return;
    const word = vocabCards.find(c => c.id === wordId);
    if (!word) return;
    try {
      const res = await fetch(`/api/vocab/words/${wordId}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Delete failed');

      setVocabCards(prev => prev.filter(c => c.id !== wordId));
      setVocabDecks(prev => prev.map(deck => deck.id === selectedDeckId ? { ...deck, cardCount: Math.max(0, (deck.cardCount || 1) - 1) } : deck));
      toast({ title: 'Word Removed 🗑️', description: `${word.term} removed.` });
    } catch (err: any) {
      console.error('removeWord error', err);
      toast({ title: 'Remove failed', description: err.message || 'Unable to remove word', variant: 'destructive' });
    }
  };


  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedDeckId(null);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowExample(false);
  };



  const handleNextCard = useCallback(() => {
    const maxIndex = selectedDeckId ? deckCards.length - 1 : mockVocabCards.length - 1;
    if (currentCardIndex < maxIndex && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
      setShowExample(false);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  }, [currentCardIndex, isTransitioning, selectedDeckId, deckCards.length]);

  const handlePrevCard = useCallback(() => {
    if (currentCardIndex > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
      setShowExample(false);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  }, [currentCardIndex, isTransitioning]);

  const toggleMastered = (cardId: string) => {
    const newMastered = new Set(mastered);
    if (newMastered.has(cardId)) {
      newMastered.delete(cardId);
      setTotalXp(prev => prev - 10);
    } else {
      newMastered.add(cardId);
      setTotalXp(prev => prev + 10);
      toast({
        title: "Word Mastered! 🎉",
        description: "Great job! You've earned 10 XP.",
      });
    }
    setMastered(newMastered);
  };

  // Audio playback function
  const playAudio = async (audioUrl?: string) => {
    if (!audioUrl || !isAudioEnabled) return;

    setIsPlayingAudio(true);
    try {
      // Simulate audio playback
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast({
        title: "Audio Played",
        description: "Pronunciation audio completed.",
      });
    } catch (error) {
      toast({
        title: "Audio Error",
        description: "Unable to play audio. Please check your connection.",
        variant: "destructive",
      });
    } finally {
      setIsPlayingAudio(false);
    }
  };

  // Quiz functionality
  const startQuiz = (mode: 'multiple-choice' | 'fill-blank' | 'matching') => {
    setQuizMode(mode);
    setQuizScore(0);
    setQuizTotalQuestions(10);
    setCurrentView('quiz');
    toast({
      title: "Quiz Started!",
      description: `Good luck with your ${mode.replace('-', ' ')} quiz!`,
    });
  };

  // Achievement system
  const checkAchievements = () => {
    if (currentStreak >= 7 && !notifications.find(n => n.title === 'Streak Master!')) {
      setNotifications(prev => [...prev, {
        id: Date.now().toString(),
        type: 'achievement',
        title: 'Streak Master!',
        message: '7-day learning streak achieved!',
        timestamp: new Date(),
        isRead: false
      }]);
    }
  };

  useEffect(() => {
    checkAchievements();
  }, [currentStreak]);

  const currentCard = selectedDeckId ? deckCards[currentCardIndex] : vocabCards[currentCardIndex];
  const isMastered = mastered.has(currentCard?.id);
  const progress = (mastered.size / vocabCards.length) * 100;

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (currentView !== 'flashcard') return;

      switch (event.key) {
        case 'ArrowLeft':
        case '<':
          event.preventDefault();
          handlePrevCard();
          break;
        case 'ArrowRight':
        case '>':
          event.preventDefault();
          handleNextCard();
          break;
        case ' ':
        case 'Enter':
          event.preventDefault();
          setIsFlipped(prev => !prev);
          break;
        case 'Escape':
          event.preventDefault();
          setCurrentView('dashboard');
          break;
      }
    };
            className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12"
          >
            {/* Enhanced Hero Header - Mobile First */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-7xl mx-auto space-y-4 sm:space-y-6"
            >
              {/* Mobile: Stacked layout, Desktop: Side by side */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                  >
                    <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                      VocabMaster Pro
                    </h1>
                    <p className="text-slate-400 text-sm sm:text-base">Advanced vocabulary learning with AI-powered features</p>
                  </div>
                </div>

                {/* Top controls - Mobile: Full width, Desktop: Compact */}
                <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-3">
                  {/* Notifications */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          className="relative bg-transparent hover:bg-slate-700 p-2 h-10 w-10"
                          onClick={() => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))}
                        >
                          <Bell className="w-5 h-5" />
                          {notifications.filter(n => !n.isRead).length > 0 && (
                            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                              {notifications.filter(n => !n.isRead).length}
                            </Badge>
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Notifications ({notifications.filter(n => !n.isRead).length} unread)</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  {/* Dark Mode Toggle */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          className="bg-transparent hover:bg-slate-700 p-2 h-10 w-10"
                          onClick={() => setIsDarkMode(!isDarkMode)}
                        >
                          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Toggle {isDarkMode ? 'Light' : 'Dark'} Mode</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  {/* Settings */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          className="bg-transparent hover:bg-slate-700 p-2 h-10 w-10"
                          onClick={() => setCurrentView('settings')}
                        >
                          <Settings className="w-5 h-5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Settings</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>

              {/* Achievement & Streak Display - Mobile: Stacked, Desktop: Side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <Card className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/20">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base text-orange-300 font-semibold truncate">{currentStreak} Day Streak</p>
                        <p className="text-xs text-orange-400/70">Keep it up!</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/20">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <Star className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base text-yellow-300 font-semibold truncate">{totalXp} XP</p>
                        <p className="text-xs text-yellow-400/70">Level {Math.floor(totalXp / 500) + 1}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Stats Grid - Mobile: 2x2, Desktop: 1x4 */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-6xl">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 hover:border-blue-500/40 transition-colors"
                >
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                      <p className="text-xs sm:text-sm text-blue-300/70 truncate">Words Mastered</p>
                    </div>
                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="text-2xl sm:text-4xl font-bold text-blue-300">{stats.completedCards}</span>
                      <span className="text-sm sm:text-lg text-blue-400/60">/ {stats.totalCards}</span>
                    </div>
                    <Progress value={progress} className="h-1.5 sm:h-2" />
                    <p className="text-xs text-slate-500">{Math.round(progress)}% complete</p>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 hover:border-purple-500/40 transition-colors"
                >
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 flex-shrink-0" />
                      <p className="text-xs sm:text-sm text-purple-300/70 truncate">Decks Completed</p>
                    </div>
                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="text-2xl sm:text-4xl font-bold text-purple-300">{stats.completedDecks}</span>
                      <span className="text-sm sm:text-lg text-purple-400/60">/ {stats.totalDecks}</span>
                    </div>
                    <div className="flex gap-0.5 sm:gap-1">
                      {vocabDecks.map((deck, idx) => (
                        <div key={deck.id} className="h-1.5 sm:h-2 flex-1 rounded bg-slate-800">
                          <motion.div
                            className="h-full rounded"
                            style={{
                              background: deck.completedCards === deck.cardCount ? '#a855f7' : '#64748b',
                              opacity: 0.6,
                            }}
                            animate={{ opacity: deck.completedCards === deck.cardCount ? [0.4, 0.8, 0.4] : 0.6 }}
                            transition={{ duration: 2, repeat: deck.completedCards === deck.cardCount ? Infinity : 0, delay: idx * 0.1 }}
                          />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">Deck completion progress</p>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -4 }}
                  className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 flex-shrink-0" />
                      <p className="text-xs sm:text-sm text-emerald-300/70 truncate">Total XP Earned</p>
                    </div>
                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="text-2xl sm:text-4xl font-bold text-emerald-300">{totalXp}</span>
                      <span className="text-sm sm:text-lg text-emerald-400/60">XP</span>
                    </div>
                    <div className="space-y-0.5 sm:space-y-1 text-xs text-slate-400">
                      <p className="truncate">• Level {Math.floor(totalXp / 500) + 1} • {vocabDecks.filter(d => d.completedCards > 0).length} active decks</p>
                      <p>• {vocabDecks.length} total decks available</p>
                    </div>
                  </div>
                </motion.div>

                {/* New Stats Card - Study Time */}
                <motion.div
                  whileHover={{ y: -4 }}
                  className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 hover:border-orange-500/40 transition-colors"
                >
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400 flex-shrink-0" />
                      <p className="text-xs sm:text-sm text-orange-300/70 truncate">Study Time Today</p>
                    </div>
                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="text-2xl sm:text-4xl font-bold text-orange-300">2.5</span>
                      <span className="text-sm sm:text-lg text-orange-400/60">hrs</span>
                    </div>
                    <div className="space-y-0.5 sm:space-y-1 text-xs text-slate-400">
                      <p>• 45 cards reviewed</p>
                      <p>• 92% accuracy rate</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* Enhanced Filter & Quick Actions - Mobile: Stacked, Desktop: Inline */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="max-w-7xl mx-auto px-4 sm:px-0 space-y-3 sm:space-y-4"
            >
              {/* Quick Actions Bar - Mobile: 2 columns, Desktop: Row */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3">
                <Button
                  onClick={() => setIsCreateDeckOpen(true)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-sm sm:text-base"
                  size="sm"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  <span className="hidden xs:inline">Create Deck</span>
                  <span className="xs:hidden">Create</span>
                </Button>
                <Button
                  onClick={() => startQuiz('multiple-choice')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm sm:text-base"
                  size="sm"
                >
                  <Target className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  <span className="hidden xs:inline">Quick Quiz</span>
                  <span className="xs:hidden">Quiz</span>
                </Button>
                <Button
                  onClick={() => setCurrentView('stats')}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm sm:text-base"
                  size="sm"
                >
                  <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  <span className="hidden xs:inline">View Stats</span>
                  <span className="xs:hidden">Stats</span>
                </Button>
                <Button
                  onClick={() => setCurrentView('settings')}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm sm:text-base col-span-2 sm:col-span-1"
                  size="sm"
                >
                  <Settings className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Settings
                </Button>
              </div>

              {/* Filter Panel */}
              {/* Filter Panel */}
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden">
                {/* Filter Header */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    {/* Search Input */}
                    <div className="flex-1 min-w-0 max-w-md">
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Search decks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-800/50 border border-slate-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder-slate-500 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Filter Toggle & Actions - Mobile: Compact, Desktop: Full */}
                    <div className="flex items-center gap-2 sm:gap-3 ml-0 sm:ml-4">
                      {/* Active Filters Indicator - Mobile: Hidden, Desktop: Show */}
                      {(searchQuery || selectedLevel || selectedDifficulty || selectedCategory) && (
                        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
                          <span className="bg-slate-700 px-2 py-1 rounded-full">
                            {[searchQuery, selectedLevel, selectedDifficulty, selectedCategory].filter(Boolean).length} active
                          </span>
                        </div>
                      )}

                      {/* Filter Toggle Button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-medium transition-all text-sm ${
                          isFilterOpen
                            ? 'bg-blue-500/20 border border-blue-500/30 text-blue-300'
                            : 'bg-slate-800/70 hover:bg-slate-700/70 border border-slate-600 text-slate-300'
                        }`}
                      >
                        <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">Filters</span>
                        <motion.div
                          animate={{ rotate: isFilterOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4" />
                        </motion.div>
                      </motion.button>

                      {/* Clear Filters - Mobile: Icon only, Desktop: With text */}
                      {(searchQuery || selectedLevel || selectedDifficulty || selectedCategory) && (
                        <motion.button
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedLevel(null);
                            setSelectedDifficulty(null);
                            setSelectedCategory(null);
                          }}
                          className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 sm:py-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 hover:text-red-200 transition-all"
                          title="Clear all filters"
                        >
                          <X className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">Clear</span>
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expandable Filter Panel */}
                <AnimatePresence>
                  {isFilterOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="border-t border-slate-700/50"
                    >
                      <div className="p-4 sm:p-5 space-y-6">
                        {/* CEFR Levels */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-blue-400" />
                            <span className="text-sm font-semibold text-slate-300">CEFR Level</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => (
                              <motion.button
                                key={level}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                                  selectedLevel === level
                                    ? `${getCEFRClasses(level, isDarkMode).background} ${getCEFRClasses(level, isDarkMode).text} ${getCEFRClasses(level, isDarkMode).border} shadow-md ring-2 ring-white/20`
                                    : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border-slate-600 hover:border-slate-500'
                                }`}
                              >
                                {level}
                              </motion.button>
                            ))}
                          </div>
                        </div>

                        {/* Difficulty */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-semibold text-slate-300">Difficulty</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {['EASY', 'MEDIUM', 'HARD'].map(diff => (
                              <motion.button
                                key={diff}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                                  selectedDifficulty === diff
                                    ? `${getDifficultyClasses(diff, isDarkMode).background} ${getDifficultyClasses(diff, isDarkMode).text} ${getDifficultyClasses(diff, isDarkMode).border} shadow-md ring-2 ring-white/20`
                                    : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border-slate-600 hover:border-slate-500'
                                }`}
                              >
                                {diff}
                              </motion.button>
                            ))}
                          </div>
                        </div>

                        {/* Categories */}
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-purple-400" />
                            <span className="text-sm font-semibold text-slate-300">Category</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {['Daily Life', 'Business', 'Academic', 'Travel', 'Emotions'].map(cat => (
                              <motion.button
                                key={cat}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                                  selectedCategory === cat
                                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md ring-2 ring-white/20 border-purple-400'
                                    : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border-slate-600 hover:border-slate-500'
                                }`}
                              >
                                {cat}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {/* End Filter Panel */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">Vocabulary Decks</h2>
                  <p className="text-slate-400 mt-1 text-sm sm:text-base">
                    {filteredDecks.length} of {mockVocabDecks.length} decks
                    {filteredDecks.length < mockVocabDecks.length && ' (filtered)'}
                  </p>
                </div>
              </div>

              {filteredDecks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                  <AnimatePresence>
                    {filteredDecks.map((deck, idx) => (
                      <motion.div
                        key={deck.id}
                        layoutId={deck.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: (idx % 8) * 0.05 }}
                        whileHover={{ y: -12 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartFlashcard(deck.id);
                        }}
                        className="group cursor-pointer h-72 sm:h-80"
                        role="button"
                        tabIndex={0}
                        aria-label={`Open ${deck.title} deck with ${deck.cardCount} cards`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleStartFlashcard(deck.id);
                          }
                        }}
                      >
                        <div className="relative h-full rounded-2xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-slate-600 transition-all shadow-xl hover:shadow-2xl group-hover:shadow-blue-500/10">
                          {/* Background Image */}
                          <div className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity"
                            style={{
                              backgroundImage: `linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(168, 85, 247, 0.2)), url('${deck.imageUrl}')`,
                            }}
                          />

                          {/* Gradient Overlay */}
                          <div className={`absolute inset-0 bg-gradient-to-br ${deck.color} opacity-60 group-hover:opacity-70 transition-opacity`} />

                          {/* Glow Effect */}
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-purple-500/0 rounded-2xl blur-xl" />
                          </div>

                          <div className="relative h-full flex flex-col p-4 sm:p-6 justify-between z-10">
                            {/* Top Section */}
                            <div className="space-y-4">
                              {/* Icon and Title - Mobile: Smaller text */}
                              <div className="flex items-center gap-2 sm:gap-3">
                                <span className="text-2xl sm:text-3xl">{deck.icon}</span>
                                <div className="min-w-0 flex-1">
                                  <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-blue-200 group-hover:bg-clip-text transition-all line-clamp-1">
                                    {deck.title}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-slate-300">{deck.cardCount} cards</p>
                                </div>
                              </div>

                              {/* Badges - Mobile: Smaller, single row */}
                              <div className="flex flex-wrap gap-1 sm:gap-2">
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${CEFR_COLORS[deck.level]} bg-black/20`}>
                                  {deck.level}
                                </span>
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${DIFFICULTY_COLORS[deck.difficulty]} bg-black/20`}>
                                  {deck.difficulty}
                                </span>
                              </div>
                            </div>

                            {/* Progress and Description */}
                            <div className="space-y-3">
                              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-2">
                                {deck.description}
                              </p>

                              {/* Progress Bar - Mobile: Compact */}
                              <div className="space-y-1 sm:space-y-2">
                                <div className="flex justify-between text-xs text-slate-300">
                                  <span>Progress</span>
                                  <span>{deck.completedCards}/{deck.cardCount}</span>
                                </div>
                                <div className="h-1.5 sm:h-2 bg-slate-700 rounded-full overflow-hidden">
                                  <motion.div
                                    className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(deck.completedCards / deck.cardCount) * 100}%` }}
                                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                                  />
                                </div>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-2 pt-2">
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStartFlashcard(deck.id);
                                  }}
                                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-2 px-3 rounded-lg transition-all shadow-lg text-xs flex items-center justify-center gap-1"
                                >
                                  <Play className="w-3 h-3" />
                                  <span className="hidden sm:inline">Flashcards</span>
                                  <span className="sm:hidden">Cards</span>
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewWordList(deck.id);
                                  }}
                                  className="flex-1 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white font-bold py-2 px-3 rounded-lg transition-all text-xs flex items-center justify-center gap-1"
                                >
                                  <BookOpen className="w-3 h-3" />
                                  <span className="hidden sm:inline">Word List</span>
                                  <span className="sm:hidden">List</span>
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    startEditDeck(deck);
                                  }}
                                  className="bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white font-bold py-2 px-2 rounded-lg transition-all text-xs flex items-center justify-center"
                                  title="Edit deck"
                                >
                                  <Settings className="w-3 h-3" />
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm(`Are you sure you want to delete "${deck.title}"? This will also delete all cards in this deck.`)) {
                                      deleteDeck(deck.id);
                                    }
                                  }}
                                  className="bg-red-700 hover:bg-red-600 border border-red-600 text-white font-bold py-2 px-2 rounded-lg transition-all text-xs flex items-center justify-center"
                                  title="Delete deck"
                                >
                                  <X className="w-3 h-3" />
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 text-slate-400"
                >
                  <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">No decks found</p>
                  <p className="text-sm">Try adjusting your filters or search terms</p>
                </motion.div>
              )}
            </motion.div>

            {/* Word List View */}
            {currentView === 'word-list' && selectedDeckId && (
              <motion.div
                key="word-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                <div className="max-w-7xl mx-auto space-y-6">
                  {/* Back Button & Deck Info */}
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleBackToDashboard}
                      className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-sm font-medium self-start"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden xs:inline">Back to Dashboard</span>
                      <span className="xs:hidden">Back</span>
                    </motion.button>

                    <div className="text-center sm:text-left">
                      <h2 className="text-xl sm:text-2xl font-bold">{vocabDecks.find(d => d.id === selectedDeckId)?.title} - Word List</h2>
                      <p className="text-slate-400 text-sm">{deckCards.length} words in this deck</p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsAddWordOpen(true)}
                      className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 transition-all text-sm font-medium shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="hidden xs:inline">Add Word</span>
                      <span className="xs:hidden">Add</span>
                    </motion.button>
                  </div>

                  {/* Word List */}
                  <div className="space-y-2 sm:space-y-3">
                    {deckCards.length > 0 ? deckCards.map((card, idx) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-slate-800/50 backdrop-blur border border-slate-700/50 rounded-lg sm:rounded-xl p-3 sm:p-4 hover:bg-slate-800/70 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2 sm:gap-4">
                          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                            <div className="flex-shrink-0">
                              <span className="text-lg sm:text-2xl">{card.term.charAt(0).toUpperCase()}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 sm:gap-2 mb-1">
                                <h3 className="text-base sm:text-lg font-bold text-white truncate">{card.term}</h3>
                                <span className="text-xs text-slate-400 italic hidden sm:inline">{card.phonetic}</span>
                              </div>
                              <p className="text-slate-300 font-medium text-sm sm:text-base">{card.translation}</p>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-1">{card.definition}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                            <div className="flex gap-0.5 sm:gap-1">
                              <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs font-semibold border ${CEFR_COLORS[card.level]}`}>
                                {card.level}
                              </span>
                              <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs font-semibold border ${DIFFICULTY_COLORS[card.difficulty]}`}>
                                {card.difficulty}
                              </span>
                            </div>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleCardClick(card)}
                              className="p-1.5 sm:p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-600/30 text-blue-400 hover:text-blue-300 transition-all"
                              title="Practice this word"
                            >
                              <Play className="w-3 h-3 sm:w-4 sm:h-4" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to remove "${card.term}" from this deck?`)) {
                                  removeWord(card.id);
                                }
                              }}
                              className="p-1.5 sm:p-2 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 hover:text-red-300 transition-all"
                              title="Remove this word"
                            >
                              <X className="w-3 h-3 sm:w-4 sm:h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12 text-slate-400"
                      >
                        <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-30" />
                        <p className="text-base sm:text-lg font-medium">No words in this deck yet</p>
                        <p className="text-sm">Click "Add Word" to start building your vocabulary!</p>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Flashcard View */}
            {currentView === 'flashcard' && currentCard && (
              <motion.div
                key="flashcard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
                  {/* Back Button & Progress - Mobile: Stacked */}
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleBackToDashboard}
                      className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-sm font-medium self-start"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden xs:inline">Back to Dashboard</span>
                      <span className="xs:hidden">Back</span>
                    </motion.button>

                    <div className="flex items-center gap-3 text-center sm:text-left">
                      <span className="text-sm text-slate-400">
                        Card <span className="font-bold text-white">{currentCardIndex + 1}</span> of <span className="font-bold">{selectedDeckId ? deckCards.length : mockVocabCards.length}</span>
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
                        animate={{ width: `${((currentCardIndex + 1) / (selectedDeckId ? deckCards.length : mockVocabCards.length)) * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Progress</span>
                      <span>{Math.round(((currentCardIndex + 1) / (selectedDeckId ? deckCards.length : mockVocabCards.length)) * 100)}%</span>
                    </div>
                  </div>

                  {/* Main Flashcard */}
                  <motion.div className="flex justify-center px-2 sm:px-4">
                    <div
                      className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-2xl h-[320px] xs:h-[360px] sm:h-[420px] md:h-[480px] lg:h-[520px] xl:h-[600px] cursor-pointer relative"
                      style={{ perspective: '1200px' }}
                      onClick={() => setIsFlipped(!isFlipped)}
                    >
                      <motion.div
                        className="relative w-full h-full [transform-style:preserve-3d]"
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.8, type: 'spring', stiffness: 120, damping: 20 }}
                      >
                        {/* Front - English Word */}
                        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden]">
                          <div className="w-full h-full rounded-xl sm:rounded-2xl md:rounded-3xl bg-gradient-to-br from-blue-600/30 to-purple-600/30 border border-blue-500/40 p-3 sm:p-4 md:p-6 lg:p-8 flex flex-col backdrop-blur-sm overflow-hidden relative group">
                            {/* Animated Background */}
                            <div className="absolute inset-0 overflow-hidden">
                              <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
                              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                            </div>

                            <div className="relative z-10 flex flex-col justify-center h-full">
                              {/* Top section with badges */}
                              <div className="flex flex-wrap gap-1 sm:gap-2 justify-center mb-2 sm:mb-4 md:mb-6">
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${CEFR_COLORS[currentCard.level]}`}>
                                  {currentCard.level}
                                </span>
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${DIFFICULTY_COLORS[currentCard.difficulty]}`}>
                                  {currentCard.difficulty}
                                </span>
                                <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
                                  {currentCard.partOfSpeech}
                                </span>
                              </div>

                              {/* Centered content area */}
                              <div className="flex-1 flex flex-col justify-center items-center text-center space-y-2 sm:space-y-3 md:space-y-4">
                                {/* Image */}
                                <div className="relative h-12 sm:h-16 md:h-20 lg:h-24 xl:h-28 w-12 sm:w-16 md:w-20 lg:w-24 xl:w-28 rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-lg mx-auto">
                                  <div
                                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                                    style={{
                                      backgroundImage: `linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(168, 85, 247, 0.3)), url('https://images.unsplash.com/photo-${1500000000000 + currentCard.id.charCodeAt(0) * 100}?w=600&h=400&fit=crop')`,
                                    }}
                                  />
                                  {/* Audio Button */}
                                  {isAudioEnabled && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            className="absolute top-1 sm:top-2 right-1 sm:right-2 w-6 h-6 sm:w-8 sm:h-8 bg-black/50 hover:bg-black/70 border border-white/20 p-0"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              playAudio();
                                            }}
                                            disabled={isPlayingAudio}
                                          >
                                            {isPlayingAudio ? (
                                              <Pause className="w-2 h-2 sm:w-3 sm:h-3" />
                                            ) : (
                                              <Volume2 className="w-2 h-2 sm:w-3 sm:h-3" />
                                            )}
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Play pronunciation</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}
                                </div>

                                {/* Word - positioned in center - Mobile: Smaller text */}
                                <div className="space-y-0.5 sm:space-y-1 md:space-y-2 lg:space-y-3">
                                  <p className="text-xs text-blue-300/80 font-semibold uppercase tracking-widest">English Word</p>
                                  <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-bold bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent leading-tight">
                                    {currentCard.term}
                                  </h2>
                                  <p className="text-xs sm:text-sm md:text-base lg:text-lg text-slate-300 font-medium italic">{currentCard.phonetic}</p>
                                </div>
                              </div>

                              {/* Bottom instruction */}
                              <div className="mt-auto pt-2 sm:pt-4">
                                <p className="text-center text-slate-400 text-xs sm:text-sm opacity-75">Click card to reveal meaning</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Back - Translation & Definition */}
                        <div
                          className="absolute inset-0 w-full h-full [backface-visibility:hidden]"
                          style={{ transform: 'rotateY(180deg)' }}
                        >
                          <div className="w-full h-full rounded-xl sm:rounded-2xl md:rounded-3xl bg-gradient-to-br from-emerald-600/30 to-teal-600/30 border border-emerald-500/40 p-3 sm:p-4 md:p-6 lg:p-8 flex flex-col backdrop-blur-sm overflow-hidden relative group">
                            {/* Animated Background */}
                            <div className="absolute inset-0 overflow-hidden">
                              <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
                              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                            </div>

                            <div className="relative z-10 flex flex-col justify-center h-full">
                              {/* Top section with badges */}
                              <div className="flex flex-wrap gap-1 sm:gap-2 justify-center mb-2 sm:mb-4 md:mb-6">
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${CEFR_COLORS[currentCard.level]}`}>
                                  {currentCard.level}
                                </span>
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold border ${DIFFICULTY_COLORS[currentCard.difficulty]}`}>
                                  {currentCard.difficulty}
                                </span>
                                <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
                                  {currentCard.partOfSpeech}
                                </span>
                              </div>

                              {/* Centered content area */}
                              <div className="flex-1 flex flex-col justify-center items-center text-center space-y-2 sm:space-y-3 md:space-y-4">
                                {/* Image */}
                                <div className="relative h-12 sm:h-16 md:h-20 lg:h-24 xl:h-28 w-12 sm:w-16 md:w-20 lg:w-24 xl:w-28 rounded-lg sm:rounded-xl md:rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-lg mx-auto">
                                  <div
                                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                                    style={{
                                      backgroundImage: `linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.3)), url('https://images.unsplash.com/photo-${1500000000000 + currentCard.id.charCodeAt(0) * 100}?w=600&h=400&fit=crop')`,
                                    }}
                                  />
                                  {/* Audio Button */}
                                  {isAudioEnabled && (
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            className="absolute top-1 sm:top-2 right-1 sm:right-2 w-6 h-6 sm:w-8 sm:h-8 bg-black/50 hover:bg-black/70 border border-white/20 p-0"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              playAudio();
                                            }}
                                            disabled={isPlayingAudio}
                                          >
                                            {isPlayingAudio ? (
                                              <Pause className="w-2 h-2 sm:w-3 sm:h-3" />
                                            ) : (
                                              <Volume2 className="w-2 h-2 sm:w-3 sm:h-3" />
                                            )}
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Play pronunciation</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  )}
                                </div>

                                {/* Translation - positioned in center - Mobile: Smaller text */}
                                <div className="space-y-0.5 sm:space-y-1 md:space-y-2 lg:space-y-3">
                                  <p className="text-xs text-emerald-300/80 font-semibold uppercase tracking-widest">Thai Translation</p>
                                  <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-bold text-emerald-200 leading-tight">{currentCard.translation}</h3>
                                </div>

                                {/* Definition - Mobile: Smaller text */}
                                <div className="space-y-0.5 sm:space-y-1 md:space-y-2 max-w-xs sm:max-w-sm md:max-w-md">
                                  <p className="text-xs text-emerald-300/70 font-semibold">Definition</p>
                                  <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">{currentCard.definition}</p>
                                </div>

                                {/* Example Button */}
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowExample(!showExample);
                                  }}
                                  className={`px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-semibold transition-all flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm ${
                                    showExample
                                      ? 'bg-emerald-500/30 border border-emerald-500/60 text-emerald-200'
                                      : 'bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-slate-300'
                                  }`}
                                >
                                  {showExample ? '▼' : '▶'} {showExample ? 'Hide' : 'Show'} Usage Example
                                </motion.button>

                                {/* Example Section */}
                                <AnimatePresence>
                                  {showExample && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      exit={{ opacity: 0, height: 0 }}
                                      className="w-full max-w-xs sm:max-w-sm md:max-w-md p-2 sm:p-3 md:p-4 rounded-lg sm:rounded-xl bg-slate-800/60 border border-slate-700/50 space-y-2 sm:space-y-3 md:space-y-4"
                                    >
                                      <div>
                                        <p className="text-xs text-emerald-400/70 font-semibold mb-1 sm:mb-2">Example in English</p>
                                        <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">{currentCard.example}</p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-emerald-400/70 font-semibold mb-1 sm:mb-2">ตัวอย่างภาษาไทย</p>
                                        <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">{currentCard.exampleTranslation}</p>
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>

                              {/* Bottom instruction */}
                              <div className="mt-auto pt-2 sm:pt-4">
                                <p className="text-center text-slate-400 text-xs sm:text-sm opacity-75">Click card to hide</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Navigation & Action Controls */}
                  <div className="space-y-4 sm:space-y-6">
                    {/* Main Controls - Mobile: Stacked, Desktop: Side by side */}
                    <div className="flex flex-col gap-3 sm:gap-4 md:gap-6">
                      <div className="flex items-center justify-between gap-2 sm:gap-3 md:gap-6">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handlePrevCard}
                          disabled={currentCardIndex === 0 || isTransitioning}
                          className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium text-xs sm:text-sm"
                          title="Previous card (← or < key)"
                        >
                          <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden xs:inline">Previous</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setIsFlipped(!isFlipped)}
                          className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition-all font-medium shadow-lg text-xs sm:text-sm"
                          title="Flip card (Space or Enter)"
                        >
                          <RotateCw className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden xs:inline ml-1">Flip Card</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleNextCard}
                          disabled={currentCardIndex === (selectedDeckId ? deckCards.length - 1 : mockVocabCards.length - 1) || isTransitioning}
                          className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium text-xs sm:text-sm"
                          title="Next card (→ or > key)"
                        >
                          <span className="hidden xs:inline">Next</span>
                          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
            
           {/* Quiz View */}
            {currentView === 'quiz' && quizMode && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Quiz Header */}
                  <div className="text-center space-y-4">
                    <h2 className="text-3xl font-bold">Quick Quiz</h2>
                    <p className="text-slate-400">Test your knowledge!</p>
                    <div className="flex justify-center gap-4">
                      <Badge className="bg-slate-700">Question {quizScore + 1} of {quizTotalQuestions}</Badge>
                      <Badge className="border-slate-600">Score: {quizScore}/{quizTotalQuestions}</Badge>
                    </div>
                  </div>

                  {/* Quiz Question - Mobile: Compact */}
                  <Card className="p-4 sm:p-8">
                    <CardContent className="space-y-4 sm:space-y-6">
                      <div className="text-center">
                        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">What does "serendipity" mean?</h3>
                        <div className="grid grid-cols-1 gap-2 sm:gap-3">
                          {['Good luck', 'Happiness', 'Surprise discovery', 'Bad fortune'].map((option, idx) => (
                            <Button
                              key={idx}
                              className="p-3 sm:p-4 h-auto text-left justify-start bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm sm:text-base"
                              onClick={() => {
                                if (option === 'Surprise discovery') {
                                  setQuizScore(prev => prev + 1);
                                  toast({ title: "Correct! 🎉", description: "Well done!" });
                                } else {
                                  toast({ title: "Incorrect", description: "The correct answer is 'Surprise discovery'", variant: "destructive" });
                                }
                              }}
                            >
                              {option}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quiz Actions - Mobile: Full width */}
                  <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                    <Button
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-600 w-full sm:w-auto"
                      onClick={() => setCurrentView('dashboard')}
                    >
                      End Quiz
                    </Button>
                    <Button
                      className="bg-blue-600 hover:bg-blue-500 w-full sm:w-auto"
                      onClick={() => {
                        // Next question logic would go here
                        toast({ title: "Next Question", description: "Loading next question..." });
                      }}
                    >
                      Next Question
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Settings View */}
            {currentView === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
                  <div className="text-center space-y-3 sm:space-y-4">
                    <h2 className="text-2xl sm:text-3xl font-bold">Settings</h2>
                    <p className="text-slate-400 text-sm sm:text-base">Customize your learning experience</p>
                  </div>

                  <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 h-auto">
                      <TabsTrigger value="general" className="text-xs sm:text-sm">General</TabsTrigger>
                      <TabsTrigger value="audio" className="text-xs sm:text-sm">Audio</TabsTrigger>
                      <TabsTrigger value="notifications" className="text-xs sm:text-sm">Notifications</TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg sm:text-xl">Appearance</CardTitle>
                          <CardDescription className="text-sm">Customize the look and feel</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base">Dark Mode</p>
                              <p className="text-xs sm:text-sm text-slate-500">Toggle between light and dark themes</p>
                            </div>
                            <Switch
                              checked={isDarkMode}
                              onCheckedChange={setIsDarkMode}
                              className="ml-3"
                            />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg sm:text-xl">Learning Preferences</CardTitle>
                          <CardDescription className="text-sm">Set your daily learning goals</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                          <div>
                            <p className="font-medium mb-2 text-sm sm:text-base">Daily Goal (cards)</p>
                            <Slider
                              value={[20]}
                              max={100}
                              step={5}
                              className="w-full"
                            />
                            <p className="text-xs sm:text-sm text-slate-500 mt-1">20 cards per day</p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="audio" className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg sm:text-xl">Audio Settings</CardTitle>
                          <CardDescription className="text-sm">Configure pronunciation and audio playback</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base">Enable Audio</p>
                              <p className="text-xs sm:text-sm text-slate-500">Play pronunciation audio for words</p>
                            </div>
                            <Switch
                              checked={isAudioEnabled}
                              onCheckedChange={setIsAudioEnabled}
                              className="ml-3"
                            />
                          </div>

                          {isAudioEnabled && (
                            <div>
                              <p className="font-medium mb-2 text-sm sm:text-base">Volume</p>
                              <Slider
                                value={volume}
                                onValueChange={setVolume}
                                max={100}
                                step={10}
                                className="w-full"
                              />
                              <p className="text-xs sm:text-sm text-slate-500 mt-1">{volume[0]}%</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="notifications" className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg sm:text-xl">Notification Preferences</CardTitle>
                          <CardDescription className="text-sm">Manage when and how you receive notifications</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 sm:space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base">Study Reminders</p>
                              <p className="text-xs sm:text-sm text-slate-500">Get reminded to study daily</p>
                            </div>
                            <Switch defaultChecked className="ml-3" />
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base">Achievement Notifications</p>
                              <p className="text-xs sm:text-sm text-slate-500">Celebrate your progress</p>
                            </div>
                            <Switch defaultChecked className="ml-3" />
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-center">
                    <Button
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-600 w-full sm:w-auto"
                      onClick={() => setCurrentView('dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Stats View */}
            {currentView === 'stats' && (
              <motion.div
                key="stats"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-screen px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
              >
                <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
                  <div className="text-center space-y-3 sm:space-y-4">
                    <h2 className="text-2xl sm:text-3xl font-bold">Your Progress</h2>
                    <p className="text-slate-400 text-sm sm:text-base">Track your learning journey</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                          <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
                          Weekly Progress
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3 sm:space-y-4">
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
                            <div key={day} className="flex items-center gap-2 sm:gap-3">
                              <span className="w-6 sm:w-8 text-xs sm:text-sm">{day}</span>
                              <Progress value={Math.random() * 100} className="flex-1 h-2 sm:h-2" />
                              <span className="w-6 sm:w-8 text-xs sm:text-sm text-right">{Math.floor(Math.random() * 20)}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                          <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
                          Achievements
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 sm:space-y-3">
                          {[
                            { title: 'First Steps', description: 'Complete your first deck', icon: '🎯' },
                            { title: 'Streak Master', description: '7-day learning streak', icon: '🔥' },
                            { title: 'Vocabulary Builder', description: 'Master 50 words', icon: '📚' },
                          ].map((achievement, idx) => (
                            <div key={idx} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-slate-800/50">
                              <span className="text-xl sm:text-2xl">{achievement.icon}</span>
                              <div className="min-w-0 flex-1">
                                <p className="font-medium text-sm sm:text-base truncate">{achievement.title}</p>
                                <p className="text-xs sm:text-sm text-slate-400">{achievement.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex justify-center">
                    <Button
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-600 w-full sm:w-auto"
                      onClick={() => setCurrentView('dashboard')}
                    >
                      Back to Dashboard
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Create Deck Dialog */}
            <Dialog open={isCreateDeckOpen} onOpenChange={setIsCreateDeckOpen}>
              <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-white">Create New Deck</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    Add a new vocabulary deck to your collection
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-300">Deck Title</label>
                    <input
                      type="text"
                      value={newDeck.title}
                      onChange={(e) => setNewDeck(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      placeholder="e.g., Business English"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300">Description</label>
                    <textarea
                      value={newDeck.description}
                      onChange={(e) => setNewDeck(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none resize-none"
                      rows={3}
                      placeholder="Brief description of the deck"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300">Category</label>
                    <input
                      type="text"
                      value={newDeck.category}
                      onChange={(e) => setNewDeck(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      placeholder="e.g., Business, Travel, Academic"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300">Level</label>
                      <select
                        value={newDeck.level}
                        onChange={(e) => setNewDeck(prev => ({ ...prev, level: e.target.value }))}
                        className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      >
                        {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => (
                          <option key={level} value={level}>{level}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-300">Difficulty</label>
                      <select
                        value={newDeck.difficulty}
                        onChange={(e) => setNewDeck(prev => ({ ...prev, difficulty: e.target.value }))}
                        className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="EASY">Easy</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HARD">Hard</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300">Icon</label>
                    <input
                      type="text"
                      value={newDeck.icon}
                      onChange={(e) => setNewDeck(prev => ({ ...prev, icon: e.target.value }))}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      placeholder="e.g., 💼, 📚, ✈️"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => setIsCreateDeckOpen(false)}
                    className="flex-1 bg-slate-700 hover:bg-slate-600"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={createDeck}
                    disabled={!newDeck.title.trim() || !newDeck.description.trim()}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500"
                  >
                    Create Deck
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Edit Deck Dialog */}
            <Dialog open={!!editingDeck} onOpenChange={() => setEditingDeck(null)}>
              <DialogContent className="sm:max-w-md bg-slate-900 border-slate-700">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-white">Edit Deck</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    Update your deck information
                  </DialogDescription>
                </DialogHeader>
                {editingDeck && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-300">Deck Title</label>
                      <input
                        type="text"
                        value={editingDeck.title}
                        onChange={(e) => setEditingDeck(prev => prev ? { ...prev, title: e.target.value } : null)}
                    onChange={(e) => setEditingDeck(prev => prev ? { ...prev, title: e.target.value } : null)}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Description</label>
                  <textarea
                    value={editingDeck.description}
                    onChange={(e) => setEditingDeck(prev => prev ? { ...prev, description: e.target.value } : null)}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none resize-none"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Category</label>
                  <input
                    type="text"
                    value={editingDeck.category}
                    onChange={(e) => setEditingDeck(prev => prev ? { ...prev, category: e.target.value } : null)}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-300">Level</label>
                    <select
                      value={editingDeck.level}
                      onChange={(e) => setEditingDeck(prev => prev ? { ...prev, level: e.target.value } : null)}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    >
                      {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-300">Difficulty</label>
                    <select
                      value={editingDeck.difficulty}
                      onChange={(e) => setEditingDeck(prev => prev ? { ...prev, difficulty: e.target.value } : null)}
                      className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Icon</label>
                  <input
                    type="text"
                    value={editingDeck.icon}
                    onChange={(e) => setEditingDeck(prev => prev ? { ...prev, icon: e.target.value } : null)}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setEditingDeck(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={updateDeck}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
              >
                Update Deck
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Word Dialog */}
        <Dialog open={isAddWordOpen} onOpenChange={setIsAddWordOpen}>
          <DialogContent className="sm:max-w-lg bg-slate-900 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-white">Add New Word</DialogTitle>
              <DialogDescription className="text-slate-400">
                Add a new vocabulary word to this deck
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300">English Word</label>
                  <input
                    type="text"
                    value={newWord.term}
                    onChange={(e) => setNewWord(prev => ({ ...prev, term: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="e.g., Serendipity"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Translation</label>
                  <input
                    type="text"
                    value={newWord.translation}
                    onChange={(e) => setNewWord(prev => ({ ...prev, translation: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="e.g., ความบังเอิญที่ดี"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300">Definition</label>
                <textarea
                  value={newWord.definition}
                  onChange={(e) => setNewWord(prev => ({ ...prev, definition: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none resize-none"
                  rows={2}
                  placeholder="The occurrence of events by chance in a happy or beneficial way"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300">Example (English)</label>
                  <input
                    type="text"
                    value={newWord.example}
                    onChange={(e) => setNewWord(prev => ({ ...prev, example: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="I found this book by..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Example (Translation)</label>
                  <input
                    type="text"
                    value={newWord.exampleTranslation}
                    onChange={(e) => setNewWord(prev => ({ ...prev, exampleTranslation: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="ฉันพบหนังสือเล่มนี้โดย..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300">Level</label>
                  <select
                    value={newWord.level}
                    onChange={(e) => setNewWord(prev => ({ ...prev, level: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  >
                    {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Difficulty</label>
                  <select
                    value={newWord.difficulty}
                    onChange={(e) => setNewWord(prev => ({ ...prev, difficulty: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Part of Speech</label>
                  <select
                    value={newWord.partOfSpeech}
                    onChange={(e) => setNewWord(prev => ({ ...prev, partOfSpeech: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="noun">Noun</option>
                    <option value="verb">Verb</option>
                    <option value="adjective">Adjective</option>
                    <option value="adverb">Adverb</option>
                    <option value="preposition">Preposition</option>
                    <option value="conjunction">Conjunction</option>
                    <option value="interjection">Interjection</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300">Phonetic</label>
                  <input
                    type="text"
                    value={newWord.phonetic}
                    onChange={(e) => setNewWord(prev => ({ ...prev, phonetic: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="/ˌserənˈdɪpəti/"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Category</label>
                  <input
                    type="text"
                    value={newWord.category}
                    onChange={(e) => setNewWord(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    placeholder="e.g., Emotions, Travel"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setIsAddWordOpen(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={addWord}
                disabled={!newWord.term.trim() || !newWord.translation.trim()}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500"
              >
                Add Word
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </AnimatePresence>
    </div>
  );
}
