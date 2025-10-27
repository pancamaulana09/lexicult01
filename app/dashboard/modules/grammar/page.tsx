"use client"
import React, { useState } from 'react';
import { BookOpen, Trophy, Target, Clock, Star, ChevronRight, Check, X, Lightbulb, Volume2, Award, TrendingUp } from 'lucide-react';

// Mock Data
const mockGrammarTopics = [
  {
    id: '1',
    slug: 'present-tense',
    title: 'Present Tense Basics',
    shortDesc: 'Learn how to form and use present tense',
    level: 'A1',
    difficulty: 'EASY',
    category: 'Verb Tenses',
    progress: 100,
    completed: true,
    xpEarned: 50,
    tags: ['verbs', 'tenses', 'basics'],
    examples: 3,
    quizzes: 2
  },
  {
    id: '2',
    slug: 'articles',
    title: 'Definite & Indefinite Articles',
    shortDesc: 'Master the use of "the", "a", and "an"',
    level: 'A1',
    difficulty: 'EASY',
    category: 'Grammar Basics',
    progress: 65,
    completed: false,
    xpEarned: 30,
    tags: ['articles', 'basics'],
    examples: 5,
    quizzes: 3
  },
  {
    id: '3',
    slug: 'past-simple',
    title: 'Past Simple Tense',
    shortDesc: 'Express actions completed in the past',
    level: 'A2',
    difficulty: 'MEDIUM',
    category: 'Verb Tenses',
    progress: 0,
    completed: false,
    xpEarned: 0,
    tags: ['verbs', 'tenses', 'past'],
    examples: 4,
    quizzes: 2
  },
  {
    id: '4',
    slug: 'adjectives',
    title: 'Adjectives & Comparatives',
    shortDesc: 'Describe and compare things effectively',
    level: 'A2',
    difficulty: 'MEDIUM',
    category: 'Descriptive Language',
    progress: 0,
    completed: false,
    xpEarned: 0,
    tags: ['adjectives', 'comparison'],
    examples: 6,
    quizzes: 3
  },
  {
    id: '5',
    slug: 'present-perfect',
    title: 'Present Perfect Tense',
    shortDesc: 'Connect past actions to the present',
    level: 'B1',
    difficulty: 'HARD',
    category: 'Verb Tenses',
    progress: 0,
    completed: false,
    xpEarned: 0,
    tags: ['verbs', 'tenses', 'advanced'],
    examples: 5,
    quizzes: 4
  },
  {
    id: '6',
    slug: 'conditionals',
    title: 'Conditional Sentences',
    shortDesc: 'Express possibilities and hypotheticals',
    level: 'B2',
    difficulty: 'HARD',
    category: 'Complex Structures',
    progress: 0,
    completed: false,
    xpEarned: 0,
    tags: ['conditionals', 'advanced'],
    examples: 7,
    quizzes: 5
  }
];

const mockQuizQuestion = {
  id: 'q1',
  question: 'Choose the correct present tense form: "She ___ to school every day."',
  options: ['go', 'goes', 'going', 'gone'],
  answer: 'goes',
  hint: 'Remember: third person singular adds -s or -es',
  explanation: 'With third person singular subjects (he, she, it), we add -s or -es to the base verb in present simple tense.'
};

const mockUserStats = {
  totalXp: 180,
  currentStreak: 7,
  longestStreak: 12,
  completedTopics: 1,
  totalTopics: 6
};

const GrammarLearningPage = () => {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [showExamples, setShowExamples] = useState(false);

  const levels = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  
  const filteredTopics = filterLevel === 'ALL' 
    ? mockGrammarTopics 
    : mockGrammarTopics.filter(t => t.level === filterLevel);

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'EASY': return 'bg-green-100 text-green-700';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-700';
      case 'HARD': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getLevelColor = (level) => {
    const colors = {
      'A1': 'bg-blue-500',
      'A2': 'bg-cyan-500',
      'B1': 'bg-purple-500',
      'B2': 'bg-pink-500',
      'C1': 'bg-orange-500',
      'C2': 'bg-red-500'
    };
    return colors[level] || 'bg-gray-500';
  };

  const handleAnswerSelect = (option) => {
    if (!isAnswered) {
      setSelectedAnswer(option);
    }
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer) {
      setIsAnswered(true);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setIsAnswered(false);
    setShowQuiz(false);
    setShowExamples(false);
  };

  if (showQuiz && selectedTopic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 p-4">
        <div className="max-w-2xl mx-auto">
          {/* Quiz Header */}
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => setShowQuiz(false)}
              className="w-12 h-12 bg-purple-800 bg-opacity-50 rounded-2xl flex items-center justify-center text-white hover:bg-opacity-70 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="text-white font-bold text-xl">
              02 of 10
            </div>
            
            <div className="flex items-center gap-2 bg-purple-800 bg-opacity-50 px-4 py-2 rounded-full">
              <Clock className="w-5 h-5 text-yellow-300" />
              <span className="text-white font-semibold">03:58</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-purple-900 bg-opacity-40 rounded-full mb-8">
            <div className="h-full w-[20%] bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-500"></div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <div className="text-sm text-gray-500 mb-3">General Knowledge</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-8">
              {mockQuizQuestion.question}
            </h2>

            {/* Options */}
            <div className="space-y-4">
              {mockQuizQuestion.options.map((option, index) => {
                const isCorrect = option === mockQuizQuestion.answer;
                const isSelected = selectedAnswer === option;
                
                let optionClass = 'w-full p-5 rounded-2xl border-2 transition-all font-semibold text-left text-lg';
                
                if (isAnswered) {
                  if (isCorrect) {
                    optionClass += ' bg-green-100 border-green-400 text-gray-800';
                  } else if (isSelected && !isCorrect) {
                    optionClass += ' bg-red-100 border-red-400 text-gray-800';
                  } else {
                    optionClass += ' bg-gray-50 border-gray-200 text-gray-600';
                  }
                } else if (isSelected) {
                  optionClass += ' bg-purple-100 border-purple-400 text-gray-800';
                } else {
                  optionClass += ' bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50 text-gray-800';
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={isAnswered}
                    className={optionClass}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {isAnswered && isCorrect && (
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                          <X className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hint */}
            {!isAnswered && (
              <div className="mt-6 p-4 bg-blue-50 rounded-xl flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-blue-900 text-sm">Hint</div>
                  <div className="text-blue-800 text-sm">{mockQuizQuestion.hint}</div>
                </div>
              </div>
            )}

            {/* Explanation */}
            {isAnswered && (
              <div className="mt-6 p-4 bg-purple-50 rounded-xl">
                <div className="font-semibold text-purple-900 mb-2">Explanation</div>
                <div className="text-purple-800">{mockQuizQuestion.explanation}</div>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="mt-6">
            {!isAnswered ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
                  selectedAnswer 
                    ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-lg hover:shadow-xl' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Check Answer
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-green-400 to-green-500 text-white shadow-lg hover:shadow-xl transition-all"
              >
                Next Question
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (showExamples && selectedTopic) {
    const examples = [
      {
        sentence: 'She goes to school every day.',
        translation: 'Ella va a la escuela todos los días.',
        explanation: 'Third person singular uses "goes" instead of "go"'
      },
      {
        sentence: 'I eat breakfast at 7 AM.',
        translation: 'Desayuno a las 7 AM.',
        explanation: 'First person uses the base form of the verb'
      },
      {
        sentence: 'They play soccer on weekends.',
        translation: 'Ellos juegan fútbol los fines de semana.',
        explanation: 'Plural subjects use the base form of the verb'
      }
    ];

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <button 
              onClick={() => setShowExamples(false)}
              className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center hover:shadow-lg transition-all"
            >
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{selectedTopic.title}</h1>
              <p className="text-gray-600">{selectedTopic.shortDesc}</p>
            </div>
          </div>

          {/* Content Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-6">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-800">Grammar Explanation</h2>
            </div>
            
            <div className="prose prose-lg mb-8">
              <p className="text-gray-700 leading-relaxed">
                The present simple tense is used to describe habits, general truths, and repeated actions. 
                For most verbs, we use the base form, but with third person singular (he, she, it), 
                we add -s or -es to the verb.
              </p>
            </div>

            <div className="bg-purple-50 rounded-2xl p-6 mb-8">
              <h3 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Key Tips
              </h3>
              <ul className="space-y-2">
                <li className="text-purple-800">✓ Add -s/-es for he/she/it</li>
                <li className="text-purple-800">✓ Use base form for I/you/we/they</li>
                <li className="text-purple-800">✓ Watch for irregular verbs (have → has)</li>
              </ul>
            </div>

            <h3 className="text-lg font-bold text-gray-800 mb-4">Examples</h3>
            <div className="space-y-4">
              {examples.map((example, index) => (
                <div key={index} className="border-l-4 border-purple-400 pl-6 py-3 bg-purple-50 rounded-r-xl">
                  <div className="flex items-start gap-3 mb-2">
                    <Volume2 className="w-5 h-5 text-purple-600 flex-shrink-0 mt-1 cursor-pointer hover:text-purple-700" />
                    <div>
                      <p className="font-semibold text-gray-800 text-lg">{example.sentence}</p>
                      <p className="text-gray-600 italic mt-1">{example.translation}</p>
                      <p className="text-sm text-purple-700 mt-2">{example.explanation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setShowExamples(false)}
              className="py-4 bg-white border-2 border-purple-600 text-purple-600 rounded-2xl font-bold hover:bg-purple-50 transition-all"
            >
              Back to Topics
            </button>
            <button
              onClick={() => {
                setShowExamples(false);
                setShowQuiz(true);
              }}
              className="py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Grammar Learning</h1>
          <p className="text-purple-100">Master grammar rules step by step</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{mockUserStats.totalXp}</div>
                <div className="text-sm text-gray-600">Total XP</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{mockUserStats.currentStreak}</div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{mockUserStats.completedTopics}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{mockUserStats.longestStreak}</div>
                <div className="text-sm text-gray-600">Best Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Level Filter */}
        <div className="bg-white rounded-2xl p-4 shadow-md mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {levels.map(level => (
              <button
                key={level}
                onClick={() => setFilterLevel(level)}
                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
                  filterLevel === level
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Grammar Topics Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTopics.map((topic) => (
            <div 
              key={topic.id}
              className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group cursor-pointer"
              onClick={() => setSelectedTopic(topic)}
            >
              {/* Topic Header */}
              <div className={`${getLevelColor(topic.level)} p-6 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-white bg-opacity-30 px-3 py-1 rounded-full text-white text-sm font-semibold">
                      {topic.level}
                    </span>
                    {topic.completed && (
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{topic.title}</h3>
                  <p className="text-white text-opacity-90 text-sm">{topic.shortDesc}</p>
                </div>
              </div>

              {/* Topic Content */}
              <div className="p-6">
                {/* Progress Bar */}
                {topic.progress > 0 && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-semibold text-purple-600">{topic.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${topic.progress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Difficulty Badge */}
                <div className="flex items-center gap-2 mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(topic.difficulty)}`}>
                    {topic.difficulty}
                  </span>
                  <span className="text-gray-500 text-sm">{topic.category}</span>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{topic.examples} examples</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="w-4 h-4" />
                    <span>{topic.quizzes} quizzes</span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {topic.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="bg-purple-50 text-purple-600 px-3 py-1 rounded-full text-xs">
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* XP Badge */}
                {topic.xpEarned > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <span className="text-gray-700 font-semibold">{topic.xpEarned} XP earned</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTopic(topic);
                      setShowExamples(true);
                    }}
                    className="py-3 bg-purple-100 text-purple-600 rounded-xl font-semibold hover:bg-purple-200 transition-all flex items-center justify-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    Learn
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTopic(topic);
                      setShowQuiz(true);
                    }}
                    className="py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Target className="w-4 h-4" />
                    Quiz
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GrammarLearningPage;