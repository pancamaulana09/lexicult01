'use client'
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Progress } from './components/ui/progress';
import { Badge } from './components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Star, 
  Flame, 
  Trophy, 
  Volume2, 
  RotateCcw, 
  CheckCircle, 
  XCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Target,
  TrendingUp
} from 'lucide-react';

const VocabPage = () => {
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [streak, setStreak] = useState(7);
  const [xp, setXp] = useState(1250);
  const [deckProgress, setDeckProgress] = useState(65);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');

  // Mock vocabulary data
  const vocabCards = [
    {
      id: 1,
      term: "Bonjour",
      translation: "Hello",
      phonetic: "/bɔ̃.ʒuʁ/",
      partOfSpeech: "Noun",
      definition: "A greeting used in French",
      example: "Bonjour, comment allez-vous?",
      exampleTranslation: "Hello, how are you?",
      level: "A1",
      difficulty: "EASY",
      audioUrl: "#",
      imageUrl: "https://placehold.co/300x200/e2e8f0/64748b?text=French+Greeting"
    },
    {
      id: 2,
      term: "Connaissance",
      translation: "Knowledge",
      phonetic: "/kɔ.nɔ.sɑ̃s/",
      partOfSpeech: "Noun",
      definition: "Familiarity, awareness, or understanding of someone or something",
      example: "Sa connaissance de la musique est impressionnante.",
      exampleTranslation: "His knowledge of music is impressive.",
      level: "B1",
      difficulty: "MEDIUM",
      audioUrl: "#",
      imageUrl: "https://placehold.co/300x200/fef3c7/d97706?text=Knowledge"
    },
    {
      id: 3,
      term: "Éphémère",
      translation: "Ephemeral",
      phonetic: "/e.femɛʁ/",
      partOfSpeech: "Adjective",
      definition: "Lasting for a very short time",
      example: "La beauté de la nature est éphémère.",
      exampleTranslation: "The beauty of nature is ephemeral.",
      level: "C1",
      difficulty: "HARD",
      audioUrl: "#",
      imageUrl: "https://placehold.co/300x200/fce7f3/be185d?text=Ephemeral"
    },
    {
      id: 4,
      term: "Sobriquet",
      translation: "Nickname",
      phonetic: "/sɔ.bʁi.kɛ/",
      partOfSpeech: "Noun",
      definition: "An informal name for a person or thing",
      example: "Son sobriquet est 'Le Renard'.",
      exampleTranslation: "His nickname is 'The Fox'.",
      level: "B2",
      difficulty: "MEDIUM",
      audioUrl: "#",
      imageUrl: "https://placehold.co/300x200/dcfce7/16a34a?text=Nickname"
    }
  ];

  const currentVocab = vocabCards[currentCard];

  const handleCardFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleAnswer = (difficulty) => {
    const isCorrect = Math.random() > 0.3; // 70% chance of being correct
    
    setSessionScore(prev => ({
      correct: isCorrect ? prev.correct + 1 : prev.correct,
      total: prev.total + 1
    }));

    if (isCorrect) {
      setXp(prev => prev + (difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 30));
      setStreak(prev => prev + 1);
    } else {
      setStreak(0);
    }

    // Move to next card after animation
    setTimeout(() => {
      if (currentCard < vocabCards.length - 1) {
        setCurrentCard(prev => prev + 1);
        setIsFlipped(false);
        setShowAnswer(false);
      } else {
        // Reset to first card when deck is complete
        setCurrentCard(0);
        setDeckProgress(100);
      }
    }, 1000);
  };

  const filteredCards = selectedDifficulty === 'all' 
    ? vocabCards 
    : vocabCards.filter(card => card.difficulty.toLowerCase() === selectedDifficulty);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-8 h-8 text-indigo-600" />
                <h1 className="text-2xl font-bold text-gray-900">Vocabulary</h1>
              </div>
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                {currentVocab.level}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-orange-600">
                <Flame className="w-5 h-5" />
                <span className="font-semibold">{streak}</span>
              </div>
              <div className="flex items-center space-x-2 text-yellow-600">
                <Trophy className="w-5 h-5" />
                <span className="font-semibold">{xp} XP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Deck Progress</span>
            <span className="text-sm text-gray-500">{Math.round(deckProgress)}% Complete</span>
          </div>
          <Progress value={deckProgress} className="h-3" />
          
          <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <span>Card {currentCard + 1} of {vocabCards.length}</span>
            <span>Score: {sessionScore.correct}/{sessionScore.total}</span>
          </div>
        </div>

        {/* Difficulty Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'easy', 'medium', 'hard'].map((difficulty) => (
            <Button
              key={difficulty}
              variant={selectedDifficulty === difficulty ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedDifficulty(difficulty)}
              className="capitalize"
            >
              {difficulty === 'all' ? 'All' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </Button>
          ))}
        </div>

        {/* Main Card Area */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Vocabulary Card */}
          <div className="flex-1">
            <Card className="h-96 relative overflow-hidden shadow-lg">
              <CardContent className="p-0 h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isFlipped ? 'back' : 'front'}
                    initial={{ rotateY: 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: -90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-white cursor-pointer"
                    onClick={handleCardFlip}
                  >
                    {!isFlipped ? (
                      // Front of card (term)
                      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        <div className="mb-4">
                          <Volume2 className="w-8 h-8 mx-auto mb-2 opacity-80" />
                          <h2 className="text-4xl font-bold mb-2">{currentVocab.term}</h2>
                          <p className="text-indigo-200 text-lg">{currentVocab.phonetic}</p>
                          <p className="text-indigo-200 text-sm mt-2">{currentVocab.partOfSpeech}</p>
                        </div>
                        <p className="text-indigo-200 text-sm">Click to reveal translation</p>
                      </div>
                    ) : (
                      // Back of card (translation)
                      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                        <h2 className="text-4xl font-bold mb-4">{currentVocab.translation}</h2>
                        <p className="text-green-200 mb-4">{currentVocab.definition}</p>
                        <div className="text-left w-full max-w-md">
                          <p className="text-green-100 text-sm mb-2">
                            <span className="font-semibold">Example:</span> {currentVocab.example}
                          </p>
                          <p className="text-green-200 text-sm italic">
                            {currentVocab.exampleTranslation}
                          </p>
                        </div>
                        <p className="text-green-200 text-sm mt-4">Click to see term</p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Answer Buttons */}
            <div className="grid grid-cols-4 gap-3 mt-6">
              <Button
                variant="outline"
                className="border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => handleAnswer('hard')}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Hard
              </Button>
              <Button
                variant="outline"
                className="border-orange-200 text-orange-700 hover:bg-orange-50"
                onClick={() => handleAnswer('medium')}
              >
                <Target className="w-4 h-4 mr-2" />
                Good
              </Button>
              <Button
                variant="outline"
                className="border-green-200 text-green-700 hover:bg-green-50"
                onClick={() => handleAnswer('easy')}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Easy
              </Button>
              <Button
                variant="outline"
                className="border-blue-200 text-blue-700 hover:bg-blue-50"
                onClick={() => {
                  setIsFlipped(true);
                  setShowAnswer(true);
                }}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Again
              </Button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 space-y-6">
            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Session Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Accuracy</span>
                    <span className="font-semibold">
                      {sessionScore.total > 0 ? Math.round((sessionScore.correct / sessionScore.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Current Streak</span>
                    <div className="flex items-center space-x-1">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="font-semibold">{streak}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">XP Earned</span>
                    <div className="flex items-center space-x-1">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="font-semibold">{xp}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Deck Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Deck Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Cards</span>
                    <span className="font-semibold">{vocabCards.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Level</span>
                    <Badge variant="outline">{currentVocab.level}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Difficulty</span>
                    <Badge variant="outline" className="capitalize">
                      {currentVocab.difficulty.toLowerCase()}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentCard(Math.max(0, currentCard - 1))}
                disabled={currentCard === 0}
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                {currentCard + 1} / {vocabCards.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentCard(Math.min(vocabCards.length - 1, currentCard + 1))}
                disabled={currentCard === vocabCards.length - 1}
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Cards */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Vocabulary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vocabCards.map((vocab, index) => (
              <Card key={vocab.id} className={`cursor-pointer transition-all hover:shadow-md ${
                index === currentCard ? 'ring-2 ring-indigo-500' : ''
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-xs">
                      {vocab.level}
                    </Badge>
                    <Badge variant="outline" className="text-xs capitalize">
                      {vocab.difficulty.toLowerCase()}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{vocab.term}</h3>
                  <p className="text-gray-600 text-sm mb-2">{vocab.translation}</p>
                  <p className="text-gray-500 text-xs">{vocab.definition}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VocabPage;
