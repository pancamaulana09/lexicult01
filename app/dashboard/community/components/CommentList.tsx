// components/community/CommentList.tsx
'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useUser } from '@clerk/nextjs';
import useSWR, { mutate } from 'swr';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

// CommentItem Component
interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    displayName: string;
    imageUrl: string | null;
    username: string;
  };
}

interface CommentItemProps {
  comment: Comment;
  isOptimistic?: boolean;
}

function CommentItem({ comment, isOptimistic = false }: CommentItemProps) {
  const timeAgo = useMemo(() => {
    return formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });
  }, [comment.createdAt]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="flex space-x-3 py-2" 
    >
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src={comment.user.imageUrl || undefined} />
        <AvatarFallback className="text-xs bg-gradient-to-r from-blue-400 to-purple-500 text-white">
          {comment.user.displayName.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-sm truncate">
            {comment.user.displayName}
          </span>
          <span 
            className="text-xs text-muted-foreground whitespace-nowrap"
            title={new Date(comment.createdAt).toLocaleString()}
          >
            {timeAgo}
          </span>
        </div>
        <p className="mt-1 text-sm whitespace-pre-wrap break-words">
          {comment.content}
        </p>
      </div>
    </motion.div>
  );
}

// CommentInput Component
interface CommentInputProps {
  onSubmit: (content: string) => Promise<void>;
  isSubmitting: boolean;
  currentUser: any;
}

function CommentInput({ onSubmit, isSubmitting, currentUser }: CommentInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    await onSubmit(content);
    setContent('');
  };

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  return (
    <form onSubmit={handleSubmit} className="flex space-x-2 pt-3 border-t border-muted-foreground/20">
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src={currentUser.imageUrl || undefined} />
        <AvatarFallback className="text-xs bg-gradient-to-r from-blue-400 to-purple-500 text-white">
          {currentUser.firstName?.charAt(0) || currentUser.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 flex space-x-2">
        <Textarea
          ref={textareaRef}
          placeholder="Post your reply"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 min-h-[40px] h-auto resize-none border-none focus:ring-0 focus:outline-none text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <Button 
          type="submit" 
          size="sm" 
          disabled={isSubmitting || !content.trim()}
        >
          {isSubmitting ? 'Posting...' : 'Reply'}
        </Button>
      </div>
    </form>
  );
}

// Main CommentList Component
interface CommentListProps {
  postId: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CommentList({ postId }: CommentListProps) {
  const { user: currentUser, isLoaded } = useUser();
  const [optimisticComments, setOptimisticComments] = useState<Comment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch comments using SWR
  const { data, error, isLoading } = useSWR<Comment[]>(
    `/api/user/posts/${postId}/comments`,
    fetcher,
    {
      refreshInterval: 0,
      revalidateOnFocus: false,
      onError: (err) => {
        toast.error('Failed to load comments');
        // console.logerror('Failed to fetch comments:', err);
      }
    }
  );

  const comments = useMemo(() => {
    return [...(data || []), ...optimisticComments];
  }, [data, optimisticComments]);

  // Scroll to latest comment
  useEffect(() => {
    if (comments.length > 0) {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments.length]);

  // WebSocket connection with reconnection logic
  useEffect(() => {
    if (!isLoaded || !currentUser?.id) return;

    const connectWebSocket = () => {
      const wsUrl = `${process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'ws://localhost:3000'}/api/realtime`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        // console.loglog('WebSocket connected');
        // Authenticate user
        ws.send(JSON.stringify({ 
          type: 'authenticate', 
          userId: currentUser.id 
        }));
        
        // Join post room
        ws.send(JSON.stringify({ 
          type: 'join_post_room', 
          postId 
        }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'NEW_COMMENT' && msg.data.postId === postId) {
            // Remove optimistic comment if it matches
            setOptimisticComments(prev => 
              prev.filter(comment => comment.id !== `optimistic-${msg.data.comment.id}`)
            );
            
            // Add new comment
            mutate(
              `/api/user/posts/${postId}/comments`,
              (current: Comment[] = []) => [...current, msg.data.comment],
              { revalidate: false }
            );
          }
        } catch (err) {
          // console.logerror('WebSocket message error:', err);
        }
      };

      ws.onerror = (err) => {
        // console.logerror('WebSocket error:', err);
      };

      ws.onclose = (event) => {
        if (event.code !== 1000) { // Not normal closure
          // Attempt to reconnect
          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, 3000);
        }
      };

      wsRef.current = ws;
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounted');
      }
    };
  }, [currentUser?.id, isLoaded, postId]);

  // Submit new comment with optimistic UI
  const handleSubmit = useCallback(async (content: string) => {
    if (!content.trim() || !currentUser) return;

    setIsSubmitting(true);
    
    // Create optimistic comment
    const optimisticComment: Comment = {
      id: `optimistic-${Date.now()}`,
      content,
      createdAt: new Date().toISOString(),
      user: {
        id: currentUser.id,
        name: currentUser.fullName || null,
        displayName: currentUser.firstName || 'User',
        imageUrl: currentUser.imageUrl || null,
        username: currentUser.username || ''
      }
    };

    // Add to optimistic comments
    setOptimisticComments(prev => [...prev, optimisticComment]);

    try {
      const response = await fetch(`/api/user/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const newComment = await response.json();
      
      // Replace optimistic comment with real comment
      setOptimisticComments(prev => 
        prev.filter(comment => comment.id !== optimisticComment.id)
      );
      
      // Add to SWR cache
      mutate(
        `/api/user/posts/${postId}/comments`,
        (current: Comment[] = []) => [...current, newComment],
        { revalidate: false }
      );
      
      toast.success('Comment added!');
    } catch (error) {
      // Remove optimistic comment on error
      setOptimisticComments(prev => 
        prev.filter(comment => comment.id !== optimisticComment.id)
      );
      
      toast.error('Failed to add comment. Please try again.');
      // console.logerror('Failed to add comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [currentUser, postId]);

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex space-x-3">
              <Skeleton className="w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex space-x-2 pt-2">
          <Skeleton className="w-8 h-8 rounded-full" />
          <div className="flex-1 flex space-x-2">
            <Skeleton className="flex-1 h-10" />
            <Skeleton className="w-16 h-10" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-4 text-red-500">
        Failed to load comments. Please try again later.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
        <AnimatePresence>
          {comments.length === 0 ? (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-muted-foreground text-center py-4"
            >
              No comments yet. Be the first to comment!
            </motion.p>
          ) : (
            comments.map((comment) => (
              <CommentItem 
                key={comment.id} 
                comment={comment}
                isOptimistic={comment.id.startsWith('optimistic-')}
              />
            ))
          )}
        </AnimatePresence>
        <div ref={commentsEndRef} />
      </div>

      {currentUser && (
        <CommentInput 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}