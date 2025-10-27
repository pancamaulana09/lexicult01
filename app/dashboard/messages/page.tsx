// app/dashboard/messages/page.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@clerk/nextjs";
import { useMessages } from "@/hooks/leximessages/messages/useMessages";
import { useChatRooms } from "@/hooks/leximessages/rooms/useChatRooms";
import { useResponsive } from "@/hooks/useResponsive";
import { notFound } from "next/navigation";
import { Message } from "@/types/leximessages/message";
import { ChatRoomWithParticipants } from "@/types/leximessages/room";
import { pusherClient } from "@/lib/pusher";
import {
  Hash,
  Menu,
  Search,
  Settings,
  Plus,
  Mic,
  Headphones,
  Volume2,
  MoreVertical,
  Send,
  SmilePlus,
  AtSign,
  HashIcon,
  MessageCircle,
  Users,
  Bell,
  Pin,
  Trash2,
  Edit3,
  Copy,
  Bookmark,
  Share2,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  MessageSquarePlus,
  FileText,
  Image,
  Paperclip,
  X,
  Check,
  Clock,
  CheckCheck
} from "lucide-react";

// Types
interface Emoji {
  id: string;
  name: string;
  emoji: string;
}

// Mock Data for Emojis
const mockEmojis: Emoji[] = [
  { id: "1", name: "thumbsup", emoji: "👍" },
  { id: "2", name: "fire", emoji: "🔥" },
  { id: "3", name: "heart", emoji: "❤️" },
  { id: "4", name: "laugh", emoji: "😂" },
  { id: "5", name: "thinking", emoji: "🤔" },
  { id: "6", name: "rocket", emoji: "🚀" },
  { id: "7", name: "clap", emoji: "👏" },
  { id: "8", name: "eyes", emoji: "👀" },
  { id: "9", name: "star", emoji: "⭐" },
  { id: "10", name: "sunglasses", emoji: "😎" },
  { id: "11", name: "party", emoji: "🎉" },
  { id: "12", name: "mindblown", emoji: "🤯" },
];

export default function MessagesPage() {
  const { userId: clerkId, isLoaded } = useAuth();
  const { isMobile } = useResponsive();
  const isTablet = false; // For now, simplified responsive logic
  const isDesktop = !isMobile && !isTablet;
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMembers, setShowMembers] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [showRoomSettings, setShowRoomSettings] = useState(false);
  const [roomToEdit, setRoomToEdit] = useState<ChatRoomWithParticipants | null>(null);
  const [editRoomName, setEditRoomName] = useState("");
  const [isUpdatingRoom, setIsUpdatingRoom] = useState(false);
  const [showAddUsers, setShowAddUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [searchedUsers, setSearchedUsers] = useState<any[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRooms, setFilteredRooms] = useState<ChatRoomWithParticipants[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Get current user ID from Clerk
  useEffect(() => {
    if (isLoaded && clerkId) {
      // Use API routes instead of direct service calls
      fetch('/api/messages/user/me', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(res => res.json())
        .then(data => {
          if (data.id) {
            setCurrentUserId(data.id);
          } else {
            console.error('User not found in database');
          }
        })
        .catch(err => {
          console.error('Failed to get user data:', err);
        });
    }
  }, [isLoaded, clerkId]);

  // Use hooks for data management
  const { rooms: chatRooms, loading: roomsLoading, error: roomsError, refreshRooms, setRooms } = useChatRooms(currentUserId || 0);
  const { messages, loading: messagesLoading, error: messagesError, addMessage, setMessages } = useMessages(activeRoom || "", currentUserId || 0);

  // Set active room when rooms load
  useEffect(() => {
    if (chatRooms.length > 0 && !activeRoom) {
      setActiveRoom(chatRooms[0].id);
    }
  }, [chatRooms, activeRoom]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Filter rooms based on search query
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredRooms(chatRooms);
    } else {
      const filtered = chatRooms.filter(room =>
        room.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.participants.some(p => p.user.displayName.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredRooms(filtered);
    }
  }, [chatRooms, searchQuery]);

  // Real-time message updates
  useEffect(() => {
    if (!activeRoom) return;

    const channel = pusherClient.subscribe(`room-${activeRoom}`);

    const newMessageHandler = (message: Message) => {
      addMessage(message);
    };

    const messageDeletedHandler = ({ messageId }: { messageId: string }) => {
      // Remove message from local state
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
    };

    channel.bind('new-message', newMessageHandler);
    channel.bind('message-deleted', messageDeletedHandler);

    return () => {
      channel.unbind('new-message', newMessageHandler);
      channel.unbind('message-deleted', messageDeletedHandler);
      pusherClient.unsubscribe(`room-${activeRoom}`);
    };
  }, [activeRoom, addMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !activeRoom || isSending || !currentUserId) return;

    setIsSending(true);
    try {
      const response = await fetch(`/api/messages/room/${activeRoom}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message.trim() }),
      });

      if (response.ok) {
        const newMessage = await response.json();
        addMessage(newMessage.message);
        setMessage("");
      } else {
        console.error('Failed to send message:', response.statusText);
        // Show user-friendly error message
        alert('Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Show user-friendly error message
      alert('Failed to send message. Please check your connection and try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateRoom = async () => {
    if (newRoomName.trim() === "" || isCreatingRoom || !currentUserId) return;

    setIsCreatingRoom(true);

    try {
      const response = await fetch('/api/messages/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRoomName.trim(),
          isGroup: true
        }),
      });

      if (response.ok) {
        setNewRoomName("");
        setShowCreateRoom(false);
        refreshRooms();
      } else {
        console.error('Failed to create room:', response.statusText);
        // Show user-friendly error message
        alert('Failed to create room. Please try again.');
      }
    } catch (error) {
      console.error('Failed to create room:', error);
      // Show user-friendly error message
      alert('Failed to create room. Please check your connection and try again.');
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleAddReaction = async (messageId: string, emoji: string) => {
    if (!activeRoom || !currentUserId) return;

    try {
      const response = await fetch(`/api/messages/room/${activeRoom}/messages/${messageId}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emoji }),
      });

      if (response.ok) {
        // Update local state optimistically
        setMessages(prev =>
          prev.map(msg => {
            if (msg.id === messageId) {
              const existingReaction = msg.reactions?.find(r => r.emoji === emoji);
              if (existingReaction) {
                return {
                  ...msg,
                  reactions: msg.reactions?.map(r =>
                    r.emoji === emoji
                      ? { ...r, count: r.count + 1, users: [...r.users, currentUserId] }
                      : r
                  )
                };
              } else {
                return {
                  ...msg,
                  reactions: [
                    ...(msg.reactions || []),
                    { emoji, count: 1, users: [currentUserId] }
                  ]
                };
              }
            }
            return msg;
          })
        );
      } else {
        console.error('Failed to add reaction:', response.statusText);
        // Show user-friendly error message
        alert('Failed to add reaction. Please try again.');
      }
    } catch (error) {
      console.error('Failed to add reaction:', error);
      // Show user-friendly error message
      alert('Failed to add reaction. Please check your connection and try again.');
    }
  };

  const handleEditRoom = (room: ChatRoomWithParticipants) => {
    if (!currentUserId) return;
    setRoomToEdit(room);
    setEditRoomName(room.name || "");
    setShowRoomSettings(true);
  };

  const handleUpdateRoom = async () => {
    if (!roomToEdit || editRoomName.trim() === "" || isUpdatingRoom || !currentUserId) return;

    setIsUpdatingRoom(true);
    try {
      // Update room name via API
      const response = await fetch(`/api/messages/rooms/${roomToEdit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editRoomName.trim() }),
      });

      if (response.ok) {
        setShowRoomSettings(false);
        setRoomToEdit(null);
        setEditRoomName("");
        refreshRooms();
      } else {
        console.error('Failed to update room:', response.statusText);
        // Show user-friendly error message
        alert('Failed to update room. Please try again.');
      }
    } catch (error) {
      console.error('Failed to update room:', error);
      // Show user-friendly error message
      alert('Failed to update room. Please check your connection and try again.');
    } finally {
      setIsUpdatingRoom(false);
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room? This action cannot be undone.')) return;

    try {
      const response = await fetch(`/api/messages/rooms/${roomId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        if (activeRoom === roomId) {
          setActiveRoom(null);
        }
        refreshRooms();
      } else {
        console.error('Failed to delete room:', response.statusText);
        // Show user-friendly error message
        alert('Failed to delete room. Please try again.');
      }
    } catch (error) {
      console.error('Failed to delete room:', error);
      // Show user-friendly error message
      alert('Failed to delete room. Please check your connection and try again.');
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to leave this room?')) return;

    try {
      const response = await fetch(`/api/messages/rooms/${roomId}/leave`, {
        method: 'POST',
      });

      if (response.ok) {
        if (activeRoom === roomId) {
          setActiveRoom(null);
        }
        refreshRooms();
      } else {
        console.error('Failed to leave room:', response.statusText);
        // Show user-friendly error message
        alert('Failed to leave room. Please try again.');
      }
    } catch (error) {
      console.error('Failed to leave room:', error);
      // Show user-friendly error message
      alert('Failed to leave room. Please check your connection and try again.');
    }
  };

  // Debounced search function
  const handleSearchUsers = useCallback(
    (query: string) => {
      if (query.trim().length < 2) {
        setSearchedUsers([]);
        return;
      }

      setIsSearchingUsers(true);
      setTimeout(async () => {
        try {
          const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
          if (response.ok) {
            const data = await response.json();
            setSearchedUsers(data.users || []);
          } else {
            console.error('Failed to search users:', response.statusText);
          }
        } catch (error) {
          console.error('Failed to search users:', error);
        } finally {
          setIsSearchingUsers(false);
        }
      }, 300);
    },
    [roomToEdit, currentUserId]
  );

  const handleAddUserToRoom = useCallback(async (userId: number) => {
    if (!roomToEdit || !currentUserId) return;

    try {
      const response = await fetch(`/api/messages/rooms/${roomToEdit.id}/participants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        refreshRooms();
        setUserSearchQuery("");
        setSearchedUsers([]);
      } else {
        console.error('Failed to add user to room:', response.statusText);
      }
    } catch (error) {
      console.error('Failed to add user to room:', error);
    }
  }, [roomToEdit, currentUserId, refreshRooms]);

  const handleRemoveUserFromRoom = useCallback(async (userId: number) => {
    if (!roomToEdit || !currentUserId) return;

    try {
      const response = await fetch(`/api/messages/rooms/${roomToEdit.id}/participants/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        refreshRooms();
      } else {
        console.error('Failed to remove user from room:', response.statusText);
      }
    } catch (error) {
      console.error('Failed to remove user from room:', error);
    }
  }, [roomToEdit, currentUserId, refreshRooms]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-resize textarea
  const adjustTextareaHeight = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 128)}px`;
    }
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [message, adjustTextareaHeight]);

  const activeRoomData = chatRooms.find(r => r.id === activeRoom);

  if (!isLoaded || !currentUserId) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Channels Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-sidebar flex flex-col border-r border-sidebar-border"
          >
            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">Language Learners</h2>
                <Button variant="ghost" size="icon">
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
              <div className="mt-3 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-sidebar-foreground/60 w-4 h-4" />
                <Input
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-sidebar border-sidebar-border text-sidebar-foreground"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-2">
                <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-sidebar-foreground/60 uppercase">
                  <span>Chat Rooms</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-6 h-6"
                    onClick={() => setShowCreateRoom(true)}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>

                {roomsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="ml-2 text-sidebar-foreground/60">Loading rooms...</span>
                  </div>
                ) : roomsError ? (
                  <div className="text-center py-4 text-red-500">
                    <p>Failed to load rooms</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={refreshRooms}
                      className="mt-2"
                    >
                      Retry
                    </Button>
                  </div>
                ) : filteredRooms.length === 0 ? (
                  <div className="text-center py-4 text-sidebar-foreground/60">
                    {searchQuery ? "No rooms match your search" : "No rooms found"}
                  </div>
                ) : (
                  filteredRooms.map(room => (
                    <button
                      key={room.id}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left ${
                        activeRoom === room.id
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      }`}
                      onClick={() => setActiveRoom(room.id)}
                    >
                      <Hash className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">
                        {room.name || room.participants.map(p => p.user.displayName).join(", ") || "Chat"}
                      </span>
                    </button>
                  ))
                )}
              </div>

              {/* Participants Sidebar */}
              {showMembers && activeRoomData && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-sidebar border-l border-sidebar-border flex flex-col"
                >
                  <div className="p-4 border-b border-sidebar-border">
                    <h3 className="font-semibold text-sidebar-foreground">
                      Members ({activeRoomData.participants.length})
                    </h3>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    <div className="p-2">
                      {activeRoomData.participants.map(participant => (
                        <div key={participant.userId} className="flex items-center gap-2 p-2 rounded hover:bg-sidebar-accent">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={participant.user.imageUrl || ""} />
                            <AvatarFallback>{participant.user.displayName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-sidebar-foreground truncate">
                              {participant.user.displayName}
                            </p>
                            <p className="text-xs text-sidebar-foreground/60 truncate">
                              {participant.user.bio || "No bio"}
                            </p>
                          </div>
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
            <div className="p-2 border-t border-sidebar-border">
              <div className="flex items-center gap-2 p-2 rounded hover:bg-sidebar-accent cursor-pointer">
                <Avatar className="w-8 h-8">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback>AJ</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-sidebar-foreground">User</p>
                  <p className="text-xs text-sidebar-foreground/60 truncate">Online</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Mic className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="h-14 bg-card border-b border-border flex items-center px-4">
          <Button
            variant="ghost"
            size="icon"
            className="mr-2"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <Hash className="w-5 h-5 mr-2 text-muted-foreground" />
          <h2 className="font-semibold text-card-foreground">
            {activeRoomData?.name || activeRoomData?.participants.map(p => p.user.displayName).join(", ") || "Chat"}
          </h2>
          <div className="ml-auto flex items-center gap-2">

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMembers(!showMembers)}
            >
              <Users className="w-5 h-5" />
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => activeRoomData && handleEditRoom(activeRoomData)}
                  >
                    <Settings className="w-5 h-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Room Settings</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-hidden flex">
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 p-4">
              <div className="max-w-3xl mx-auto space-y-6">
                {messagesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="ml-2">Loading messages...</span>
                  </div>
                ) : messagesError ? (
                  <div className="flex items-center justify-center py-8 text-red-500">
                    <p>Failed to load messages</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.location.reload()}
                      className="mt-2"
                    >
                      Retry
                    </Button>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center py-8 text-muted-foreground">
                    <MessageCircle className="w-8 h-8 mr-2" />
                    <span>No messages yet. Start the conversation!</span>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const prevMsg = index > 0 ? messages[index - 1] : null;
                    const isSameSender = prevMsg?.sender.id === msg.sender.id;

                    return (
                      <MessageItem
                        key={msg.id}
                        msg={msg}
                        isSameSender={isSameSender}
                        currentUserId={currentUserId}
                        handleAddReaction={handleAddReaction}
                      />
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t border-border">
              <div className="max-w-3xl mx-auto">
                <div className="bg-accent rounded-lg p-2 flex items-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <SmilePlus className="w-5 h-5" />
                  </Button>

                  <div className="flex-1 mx-2">
                    <textarea
                      ref={inputRef}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={`Message ${activeRoomData?.name || activeRoomData?.participants.map(p => p.user.displayName).join(", ") || "#chat"}`}
                      className="w-full bg-transparent border-none resize-none text-foreground placeholder-muted-foreground focus:outline-none max-h-32"
                      rows={1}
                    />
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={handleSendMessage}
                    disabled={!message.trim() || isSending}
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojiPicker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="absolute bottom-20 right-4 bg-popover border border-border rounded-lg p-3 w-64 z-10"
          >
            <div className="grid grid-cols-8 gap-1">
              {mockEmojis.map(emoji => (
                <button
                  key={emoji.id}
                  className="p-2 rounded hover:bg-accent text-lg"
                  onClick={() => {
                    setMessage(prev => prev + emoji.emoji);
                    setShowEmojiPicker(false);
                    inputRef.current?.focus();
                  }}
                >
                  {emoji.emoji}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreateRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowCreateRoom(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-lg p-6 w-96 mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Create New Room</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCreateRoom(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Room Name</label>
                  <Input
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="Enter room name..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleCreateRoom();
                      }
                    }}
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateRoom(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateRoom}
                    disabled={!newRoomName.trim() || isCreatingRoom}
                  >
                    {isCreatingRoom ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Room"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room Settings Modal */}
      <AnimatePresence>
        {showRoomSettings && roomToEdit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowRoomSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-lg p-6 w-96 mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Room Settings</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowRoomSettings(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Room Name</label>
                  <Input
                    value={editRoomName}
                    onChange={(e) => setEditRoomName(e.target.value)}
                    placeholder="Enter room name..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleUpdateRoom();
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Participants</label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {roomToEdit.participants.map(participant => (
                      <div key={participant.userId} className="flex items-center justify-between p-2 bg-muted rounded">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={participant.user.imageUrl || ""} />
                            <AvatarFallback>{participant.user.displayName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{participant.user.displayName}</span>
                        </div>
                        {participant.userId !== currentUserId && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveUserFromRoom(participant.userId)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Add Users</label>
                  <div className="relative">
                    <Input
                      value={userSearchQuery}
                      onChange={(e) => {
                        setUserSearchQuery(e.target.value);
                        handleSearchUsers(e.target.value);
                      }}
                      placeholder="Search users..."
                      className="mb-2"
                    />
                    {isSearchingUsers && (
                      <div className="flex items-center justify-center py-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    )}
                    {searchedUsers.length > 0 && (
                      <div className="absolute top-full left-0 right-0 bg-popover border border-border rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                        {searchedUsers
                          .filter(user => !roomToEdit.participants.some(p => p.userId === user.id))
                          .map(user => (
                            <button
                              key={user.id}
                              className="w-full flex items-center gap-2 p-2 hover:bg-accent text-left"
                              onClick={() => handleAddUserToRoom(user.id)}
                            >
                              <Avatar className="w-6 h-6">
                                <AvatarImage src={user.imageUrl || ""} />
                                <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className="text-sm">{user.displayName}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 justify-between">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleLeaveRoom(roomToEdit.id)}
                      className="text-orange-600 hover:text-orange-700"
                    >
                      Leave Room
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleDeleteRoom(roomToEdit.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Delete Room
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowRoomSettings(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleUpdateRoom}
                      disabled={!editRoomName.trim() || isUpdatingRoom}
                    >
                      {isUpdatingRoom ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// MessageItem component for better performance
const MessageItem = React.memo(({
  msg,
  isSameSender,
  currentUserId,
  handleAddReaction
}: {
  msg: Message;
  isSameSender: boolean;
  currentUserId: number | null;
  handleAddReaction: (messageId: string, emoji: string) => void;
}) => (
  <motion.div
    key={msg.id}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className="flex group"
  >
    {!isSameSender ? (
      <Avatar className="w-10 h-10 mr-3 flex-shrink-0">
        <AvatarImage src={msg.sender.imageUrl || ""} />
        <AvatarFallback>{msg.sender.displayName.charAt(0)}</AvatarFallback>
      </Avatar>
    ) : (
      <div className="w-10 h-10 mr-3" />
    )}

    <div className="flex-1 min-w-0">
      <div className="flex items-baseline">
        {!isSameSender && (
          <span className="font-semibold text-card-foreground mr-2">
            {msg.sender.displayName}
          </span>
        )}
        <span className="text-xs text-muted-foreground">
          {new Date(msg.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
      </div>

      <p className="text-card-foreground mt-1">{msg.content}</p>

      {msg.reactions && msg.reactions.length > 0 && (
        <div className="flex gap-1 mt-2">
          {msg.reactions.map((reaction, idx) => (
            <button
              key={idx}
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                reaction.users.includes(currentUserId || 0)
                  ? "bg-accent text-accent-foreground"
                  : "bg-accent/50 text-accent-foreground/70 hover:bg-accent"
              }`}
              onClick={() => handleAddReaction(msg.id, reaction.emoji)}
            >
              <span>{reaction.emoji}</span>
              <span>{reaction.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 mt-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => handleAddReaction(msg.id, "👍")}
        >
          <SmilePlus className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => navigator.clipboard.writeText(msg.content)}
        >
          <Copy className="w-4 h-4" />
        </Button>
      </div>
    </div>
  </motion.div>
));

MessageItem.displayName = 'MessageItem';

// Loading component for better UX
const LoadingMessages = () => (
  <div className="flex items-center justify-center py-8">
    <Loader2 className="w-6 h-6 animate-spin mr-2" />
    <span className="text-muted-foreground">Loading messages...</span>
  </div>
);
