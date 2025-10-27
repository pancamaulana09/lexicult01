import {
  BookOpen,
  Edit3,
  Zap,
  Award,
  Home,
  UserPlus,
  MessageSquare,
  Mic,
  User, 
  MessageCircle,
  Users,
  Trophy,
  Boxes,
  Headphones,
  MessagesSquare,
  BarChart,
  Settings,
  Bot,
  ChartBar,
  Globe,
  UserCog,
} from 'lucide-react';


import { PromptTemplate } from '@/types';

import type { LearningModule, InteractiveFeature } from '@/types/learning';
import { Inter } from "next/font/google";
import localFont from 'next/font/local';


// 🌍 CEFR Levels
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const SIDEBAR_ITEMS  = [
    {
      id: "learning-hub",
      label: "Main Learning Hub",
      items: [
        { id: "home", title: "Home", icon: Home, url: "/" },
        { id: "modules", title: "Modules", icon: Boxes, url: "/dashboard" },
      ]
    },
    
    {
      id: "stories-reading",
      label: "Stories & Reading",
      items: [
        { id: "stories", title: "Stories", icon: BookOpen, url: "/dashboard/stories" },
        { id: "audio-lab", title: "Audio Lab", icon: Headphones, url: "/dashboard/storyreader" },
      ]
    },
    {
      id: "community-social",
      label: "Community & Social",
      items: [
        { id: "community", title: "Community", icon: MessageCircle, url: "/dashboard/community" },
        { id: "messages", title: "Messages", icon: MessagesSquare, url: "/dashboard/messages" },
        { id: "leaderboard", title: "Leaderboard", icon: BarChart, url: "/dashboard/leaderboard" },
      ]
    },
    {
      id: "ai-tools",
      label: "AI Tools",
      items: [
        { id: "chatbot", title: "AI Chatbot", icon: Bot, url: "/dashbboard/ai-chatbot" },
        { id: "voice", title: "Voice Assistant", icon: Mic, url: "/dashboard/voice-assistant" },
      ]
    },
    {
      id: "tracking-settings",
      label: "Tracking & Settings",
      items: [
        { id: "progress", title: "Progress Tracker", icon: ChartBar, url: "/progress" },
        { id: "settings", title: "Settings", icon: Settings, url: "/dashboard/settings" },
        { id: "admin", title: "admin settings", icon: UserCog , url: "/dashboard/admin" },
      ]
    }
  ];





// 🛠️ Admin-specific links
export const ADMIN_FEATURES = [
  { label: 'Panel Admin', href: '/dashboard/admin' },
  { label: 'Materi Management', href: '/dashboard/admin/materi' },
  { label: 'Cerita Management', href: '/dashboard/admin/cerita' },
  { label: 'Booking Management', href: '/dashboard/admin/booking' },
];

// 📚 Learning Modules (Grammar, Vocab, etc.)
export const LEARNING_MODULES: LearningModule[] = [
  {
    title: 'Grammar',
    slug: 'grammar',
    description: 'Master grammar rules and structures',
    progress: '75%',
    level: 'A1-C2',
    color: '',
    icon: BookOpen
  },
  {
    title: 'Kosakata',
    slug: 'vocabulary',
    description: 'Expand your vocabulary with interactive lessons',
    progress: '60%',
    level: 'A1-C2',
    color: '',
    icon: Edit3
  },
  {
    title: 'Latihan',
    slug: 'practice',
    description: 'Practice exercises and quizzes',
    progress: '45%',
    level: 'A1-C2',
    color: '',
    icon: Zap
  },
  {
    title: 'Quiz',
    slug: 'quiz',
    description: 'Test your knowledge with comprehensive quizzes',
    progress: '30%',
    level: 'A1-C2',
    color: '',
    icon: Award
  }
];

// 🤖 Interactive Features
export const INTERACTIVE_FEATURES: InteractiveFeature[] = [
  {
    title: 'Story Reader + Audio Player',
    slug: 'story-audio',
    description: 'Listen and read interactive stories',
    type: 'Per Level',
    color: 'bg-gray-700',
    image: '/SVG/Walking Contradiction.svg',
    href: '/dashboard/story-reader'
  },
  {
    title: 'AI Chatbot',
    slug: 'ai-chatbot',
    description: 'Practice conversations with AI',
    type: 'Koreksi + Roleplay',
    color: 'bg-gray-700',
    image: '/SVG/Roboto.svg',
    href: '/dashboard/ai-chatbot' // fixed spelling
  },
  {
    title: 'Voice Assistant',
    slug: 'voice-assistant',
    description: 'AI-powered speaking practice',
    type: 'Booking Voice AI',
    color: 'bg-gray-700',
    image: '/SVG/Runner.svg',
    href: '/dashboard/voice-assistant' // fixed spelling
  }
];

// 🎯 Optional: For UI progress bars, charts, etc.
export const PROGRESS_COLORS = [
  'from-green-400 to-green-600',
  'from-blue-400 to-blue-600',
  'from-orange-400 to-orange-600',
  'from-purple-400 to-purple-600',
];

// 🏷️ Badge Color Per Level
export const LEVEL_BADGE_COLORS: Record<Level, string> = {
  A1: 'bg-green-100 text-green-800',
  A2: 'bg-green-200 text-green-900',
  B1: 'bg-yellow-100 text-yellow-800',
  B2: 'bg-yellow-200 text-yellow-900',
  C1: 'bg-blue-100 text-blue-800',
  C2: 'bg-blue-200 text-blue-900',
};

// feature / LEXIBOT
export const levelColors: Record<string, string> = {
  "Welcome": "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300",
  "A1": "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  "A2": "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  "B1": "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
  "B2": "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  "C1": "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
  "C2": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400"
};

export const promptTemplates: PromptTemplate[] = [
  // ... Paste the entire promptTemplates array here ...
  {
    id: "basic-intro",
    title: "Perkenalan Dasar",
    description: "Belajar memperkenalkan diri dalam bahasa Jerman",
    prompt: "Ajari saya cara memperkenalkan diri dalam bahasa Jerman. Berikan contoh kalimat dengan terjemahan dan cara pengucapan.",
    category: "Conversation",
    level: "A1",
    icon: User
  },
  // etc.
];

export const initialMessages = [{
  id: "welcome",
  role: "bot" as const,
  text: "Guten Tag! 👋 Saya adalah asisten AI untuk belajar bahasa Jerman. Saya siap membantu Anda belajar grammar, vocabulary, pronunciation, dan conversation. Pilih template bantuan di bawah atau tanyakan langsung!",
  timestamp: new Date(),
  level: "Welcome",
  category: "General"
}];

export const initialChatSessions = [{
  id: "1",
  title: "Pelajaran Umum",
  lastMessage: "Guten Tag! Saya siap membantu...",
  timestamp: new Date(),
  level: "A1",
  category: "General"
}];


// my font 
export const nighty = localFont({
  src: '../public/Dripdrop Alt.ttf', // ✅ Adjusted path
  variable: '--font-nighty',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// ------------------------ cerita Page 
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'level', label: 'By Level' },
  { value: 'progress', label: 'By Progress' },
];


export const CEFR_LEVELS = [
  { key: 'all', label: 'All Levels', color: 'bg-slate-600', description: 'View all stories' },
  { key: 'A1', label: 'A1 - Beginner', color: 'bg-green-600', description: 'Basic phrases and expressions' },
  { key: 'A2', label: 'A2 - Elementary', color: 'bg-blue-600', description: 'Simple everyday topics' },
  { key: 'B1', label: 'B1 - Intermediate', color: 'bg-yellow-600', description: 'Familiar matters and interests' },
  { key: 'B2', label: 'B2 - Upper-Intermediate', color: 'bg-orange-600', description: 'Complex texts and abstract topics' },
  { key: 'C1', label: 'C1 - Advanced', color: 'bg-red-600', description: 'Demanding texts and nuanced meaning' },
];


export const levelLabels: Record<string, string> = {
  A1: "Pemula",
  A2: "Dasar",
  B1: "Menengah",
  B2: "Menengah Atas",
  C1: "Lanjut",
  C2: "Mahir",
};


export const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN']

export const ADMIN_NAV_ITEMS = [
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: 'layout-dashboard',
  },
  {
    title: 'Users',
    href: '/admin/users',
    icon: 'users',
  },
  {
    title: 'Languages',
    href: '/admin/languages',
    icon: 'globe',
  },
  {
    title: 'Stories',
    href: '/admin/stories',
    icon: 'book',
  },
  {
    title: 'Grammar',
    href: '/admin/grammar',
    icon: 'file-text',
  },
  {
    title: 'Vocabulary',
    href: '/admin/vocab',
    icon: 'list',
  },
  {
    title: 'Posts',
    href: '/admin/posts',
    icon: 'message-square',
  },
  {
    title: 'Analytics',
    href: '/admin/analytics',
    icon: 'bar-chart',
  },
]


export const DIFFICULTY_LEVELS = [
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' },
]

export const LEARNING_GOALS = [
  { value: 'DAILY', label: 'Daily Conversation' },
  { value: 'WORK', label: 'Work/Business' },
  { value: 'STUDY', label: 'Academic Study' },
  { value: 'TRAVEL', label: 'Travel' },
  { value: 'OTHER', label: 'Other' },
]

export const LEARNING_STYLES = [
  { value: 'VISUAL', label: 'Visual' },
  { value: 'AUDITORY', label: 'Auditory' },
  { value: 'READING', label: 'Reading/Writing' },
  { value: 'KINESTHETIC', label: 'Kinesthetic' },
]