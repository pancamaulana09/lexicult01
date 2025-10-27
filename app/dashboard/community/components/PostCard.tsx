// components/community/PostCard.tsx
'use client';

import { useState, memo } from 'react';
import { useUser } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import CommentList from './CommentList';

interface Post {
  id: string;
  content: string;
  tags: string[];
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    displayName: string;
    imageUrl: string | null;
    username: string;
  };
  likes: { userId: string }[];
  _count: {
    likes: number;
    comments: number;
  };
}

interface PostCardProps {
  post: Post;
}

function PostCard({ post }: PostCardProps) {
  const { user: currentUser } = useUser();
  const [isLiked, setIsLiked] = useState(
    !!currentUser && post.likes.some(like => like.userId === currentUser.id)
  );
  const [likeCount, setLikeCount] = useState(post._count.likes);
  const [showComments, setShowComments] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!currentUser || isLiking) return;
    setIsLiking(true);
    try {
      const response = await fetch(`/api/user/posts/${post.id}/like`, {
        method: isLiked ? 'DELETE' : 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        setIsLiked(!isLiked);
        setLikeCount(data.likeCount);
      }
    } catch (error) {
      // console.loglogerror('Failed to like post:', error);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.03)" }}
      className="border-b border-border/50 py-4 px-4 transition-colors duration-200 dark:hover:bg-muted/30 hover:cursor-pointer"
      onClick={(e) => {
        // Don't navigate if clicking on interactive elements
        if ((e.target as HTMLElement).closest('button, a')) return;
        window.location.href = `/community/post/${post.id}`;
      }}
    >
      <div className="flex space-x-3">
        {/* User Avatar (not clickable) */}
        <div className="flex-shrink-0">
          <Avatar className="w-10 h-10">
            <AvatarImage src={post.user.imageUrl || undefined} />
            <AvatarFallback className="text-xs bg-gradient-to-r from-blue-400 to-purple-500 text-white">
              {post.user.displayName.charAt(0)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* User Info */}
          <div className="flex items-center space-x-1">
            <Link 
              href={`/dashboard/user/${post.user.displayName}`} 
              className="font-bold hover:underline truncate"
            >
              {post.user.displayName}
            </Link>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground text-sm">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
            <div className="ml-auto flex items-center space-x-1">
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-full">
                <Bookmark className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted rounded-full">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Post Content */}
          <div className="mt-1">
            <p className="text-foreground whitespace-pre-wrap break-words">{post.content}</p>

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {post.tags.map((tag) => (
                  <Badge 
                    key={tag} 
                    variant="secondary"
                    className="rounded-full px-2 py-0.5 text-xs hover:bg-secondary/80 cursor-pointer bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between max-w-md mt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={isLiking}
              className={`group flex items-center gap-1 h-8 rounded-full px-2 ${
                isLiked 
                  ? 'text-red-500 hover:bg-red-500/10' 
                  : 'text-muted-foreground hover:bg-red-500/10 hover:text-red-500'
              }`}
            >
              <motion.div
                whileTap={{ scale: 1.2 }}
                animate={{ scale: isLiked ? [1, 1.3, 1] : 1 }}
                transition={{ duration: 0.3 }}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              </motion.div>
              <span className="text-sm">{likeCount}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="group flex items-center gap-1 h-8 rounded-full px-2 text-muted-foreground hover:bg-blue-500/10 hover:text-blue-500"
            >
              <MessageCircle className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm">{post._count.comments}</span>
            </Button>

            <Button 
              variant="ghost" 
              size="sm" 
              className="group flex items-center gap-1 h-8 rounded-full px-2 text-muted-foreground hover:bg-green-500/10 hover:text-green-500"
            >
              <Share2 className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm">Share</span>
            </Button>
          </div>

          {/* Comments Section */}
          <AnimatePresence>
            {showComments && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden mt-3"
              >
                <div className="border-t border-border/50 pt-3">
                  <CommentList postId={post.id} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
}

export default memo(PostCard);
