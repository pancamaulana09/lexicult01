export interface User {
  id: string;
  name: string;
  image?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  role?: 'admin' | 'moderator' | 'member';
  lastSeen?: Date;
}

export interface Message {
  id: string;
  text: string;
  user: User;
  timestamp: Date;
  reactions?: { emoji: string; count: number; users: string[] }[];
  threadCount?: number;
  attachments?: { type: string; url: string; name: string }[];
  parentId?: string;
  edited?: boolean;
  editedAt?: Date;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  type: 'text' | 'voice' | 'announcement';
  isPrivate: boolean;
  memberCount: number;
  unreadCount?: number;
  isActive?: boolean;
  lastMessage?: Message;
  members?: User[];
}

export interface Community {
  id: string;
  name: string;
  image?: string;
  description: string;
  memberCount: number;
  onlineCount: number;
  channels: Channel[];
  members: User[];
  owner: User;
}

export interface ChatState {
  activeCommunity: Community | null;
  activeChannel: Channel | null;
  messages: Message[];
  users: User[];
  currentUser: User | null;
  isDarkMode: boolean;
  isMobile: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ChatContextType extends ChatState {
  // Actions
  toggleTheme: () => void;
  sendMessage: (text: string, attachments?: File[]) => Promise<void>;
  setActiveChannel: (channel: Channel) => void;
  setActiveCommunity: (community: Community) => void;
  addReaction: (messageId: string, emoji: string) => void;
  removeReaction: (messageId: string, emoji: string) => void;
  editMessage: (messageId: string, newText: string) => void;
  deleteMessage: (messageId: string) => void;
  setUserStatus: (status: User['status']) => void;
  // Stream specific
  client: any;
  channel: any;
}

export type StatusType = 'online' | 'away' | 'busy' | 'offline';