// src/lib/constants/admin.ts

// Admin roles that have access to the admin panel
export const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN']

// Navigation items for the admin sidebar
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

// CEFR (Common European Framework of Reference for Languages) levels
export const CEFR_LEVELS = [
  { value: 'A1', label: 'A1 - Beginner' },
  { value: 'A2', label: 'A2 - Elementary' },
  { value: 'B1', label: 'B1 - Intermediate' },
  { value: 'B2', label: 'B2 - Upper Intermediate' },
  { value: 'C1', label: 'C1 - Advanced' },
  { value: 'C2', label: 'C2 - Proficiency' },
]

// Difficulty levels for content
export const DIFFICULTY_LEVELS = [
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' },
]

// Learning goals for users
export const LEARNING_GOALS = [
  { value: 'DAILY', label: 'Daily Conversation' },
  { value: 'WORK', label: 'Work/Business' },
  { value: 'STUDY', label: 'Academic Study' },
  { value: 'TRAVEL', label: 'Travel' },
  { value: 'OTHER', label: 'Other' },
]

// Learning styles for users
export const LEARNING_STYLES = [
  { value: 'VISUAL', label: 'Visual' },
  { value: 'AUDITORY', label: 'Auditory' },
  { value: 'READING', label: 'Reading/Writing' },
  { value: 'KINESTHETIC', label: 'Kinesthetic' },
]

// Notification types
export const NOTIFICATION_TYPES = [
  { value: 'ACHIEVEMENT', label: 'Achievement' },
  { value: 'COMMENT', label: 'Comment' },
  { value: 'FOLLOW', label: 'Follow' },
  { value: 'SYSTEM', label: 'System' },
]

// Realtime event types
export const REALTIME_EVENT_TYPES = [
  { value: 'POST_CREATED', label: 'Post Created' },
  { value: 'COMMENT_ADDED', label: 'Comment Added' },
  { value: 'LIKE_ADDED', label: 'Like Added' },
  { value: 'FOLLOWED', label: 'Followed' },
  { value: 'SYSTEM', label: 'System' },
]

// Default pagination settings
export const DEFAULT_PAGINATION = {
  PAGE_SIZE: 10,
  PAGE_SIZES: [10, 20, 50, 100],
}

// Date format options
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  API: 'yyyy-MM-dd',
  FULL: 'PPpp',
}

// Status options for various entities
export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', color: 'green' },
  { value: 'inactive', label: 'Inactive', color: 'red' },
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'archived', label: 'Archived', color: 'gray' },
]

// Export types for TypeScript
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'
export type LearningGoal = 'DAILY' | 'WORK' | 'STUDY' | 'TRAVEL' | 'OTHER'
export type LearningStyle = 'VISUAL' | 'AUDITORY' | 'READING' | 'KINESTHETIC'
export type NotificationType = 'ACHIEVEMENT' | 'COMMENT' | 'FOLLOW' | 'SYSTEM'
export type RealtimeEventType = 'POST_CREATED' | 'COMMENT_ADDED' | 'LIKE_ADDED' | 'FOLLOWED' | 'SYSTEM'

// Icons mapping for navigation (used with Lucide React)
export const ICONS = {
  'layout-dashboard': 'LayoutDashboard',
  'users': 'Users',
  'globe': 'Globe',
  'book': 'Book',
  'file-text': 'FileText',
  'list': 'List',
  'message-square': 'MessageSquare',
  'bar-chart': 'BarChart',
  'settings': 'Settings',
  'log-out': 'LogOut',
  'plus': 'Plus',
  'edit': 'Pencil',
  'trash': 'Trash2',
  'search': 'Search',
  'filter': 'Filter',
  'download': 'Download',
  'upload': 'Upload',
  'eye': 'Eye',
  'eye-off': 'EyeOff',
  'check': 'Check',
  'x': 'X',
  'alert-triangle': 'AlertTriangle',
  'info': 'Info',
  'help-circle': 'HelpCircle',
  'refresh-cw': 'RefreshCw',
  'chevron-left': 'ChevronLeft',
  'chevron-right': 'ChevronRight',
  'chevron-up': 'ChevronUp',
  'chevron-down': 'ChevronDown',
  'menu': 'Menu',
  'user': 'User',
  'lock': 'Lock',
  'mail': 'Mail',
  'phone': 'Phone',
  'calendar': 'Calendar',
  'clock': 'Clock',
  'star': 'Star',
  'heart': 'Heart',
  'thumbs-up': 'ThumbsUp',
  'thumbs-down': 'ThumbsDown',
  'share': 'Share2',
  'copy': 'Copy',
  'link': 'Link',
  'image': 'Image',
  'video': 'Video',
  'audio': 'Volume2',
  'document': 'FileText',
  'code': 'Code',
  'database': 'Database',
  'server': 'Server',
  'cloud': 'Cloud',
  'wifi': 'Wifi',
  'bluetooth': 'Bluetooth',
  'battery': 'Battery',
  'power': 'Power',
  'sun': 'Sun',
  'moon': 'Moon',
  'theme': 'SunMoon',
}

// Color variants for UI components
export const COLOR_VARIANTS = {
  primary: 'primary',
  secondary: 'secondary',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  info: 'info',
  default: 'default',
}

// Button variants
export const BUTTON_VARIANTS = [
  { value: 'default', label: 'Default' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'link', label: 'Link' },
  { value: 'destructive', label: 'Destructive' },
]

// Input types
export const INPUT_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'password', label: 'Password' },
  { value: 'number', label: 'Number' },
  { value: 'tel', label: 'Telephone' },
  { value: 'url', label: 'URL' },
  { value: 'date', label: 'Date' },
  { value: 'time', label: 'Time' },
  { value: 'datetime-local', label: 'Date & Time' },
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'color', label: 'Color' },
  { value: 'file', label: 'File' },
  { value: 'search', label: 'Search' },
]

// Export all constants as a single object for convenience
export const ADMIN_CONSTANTS = {
  ROLES: ADMIN_ROLES,
  NAV_ITEMS: ADMIN_NAV_ITEMS,
  CEFR_LEVELS,
  DIFFICULTY_LEVELS,
  LEARNING_GOALS,
  LEARNING_STYLES,
  NOTIFICATION_TYPES,
  REALTIME_EVENT_TYPES,
  DEFAULT_PAGINATION,
  DATE_FORMATS,
  STATUS_OPTIONS,
  ICONS,
  COLOR_VARIANTS,
  BUTTON_VARIANTS,
  INPUT_TYPES,
}