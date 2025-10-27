// components/community/NewPostForm.tsx
'use client';

import { useState, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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

interface NewPostFormProps {
  onPostCreated: (post: Post) => void;
}

export default function NewPostForm({ onPostCreated }: NewPostFormProps) {
  const { user } = useUser();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!content.trim() || !user) return;

      setIsSubmitting(true);

      try {
        const response = await fetch('/api/user/posts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            content,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to create post: ${response.statusText}`);
        }

        const newPost: Post = await response.json();
        onPostCreated(newPost);

        // Reset form
        setContent('');
      } catch (error) {
        // console.logerror('Failed to create post:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [content, user, onPostCreated]
  );

  // Calculate character count and remaining characters
  const charCount = content.length;
  const maxLength = 280;
  const remainingChars = maxLength - charCount;

  return (
    <div className="p-4 border-b border-border">
      <form onSubmit={handleSubmit}>
        <div className="flex space-x-3">
          {/* User Avatar */}
          <div className="flex-shrink-0">
            <Avatar className="w-10 h-10">
              <AvatarImage src={user?.imageUrl || undefined} />
              <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-500 text-white">
                {user?.firstName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Post Input Area */}
          <div className="flex-1">
            <Textarea
              id="new-post-form"
              placeholder="What's happening?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[100px] border-0 p-0 text-lg resize-none focus-visible:ring-0 focus-visible:ring-offset-0"
              maxLength={maxLength}
            />

            {/* Character Counter */}
            {charCount > 0 && (
              <div className="flex justify-end mt-2">
                <span 
                  className={`text-sm ${
                    remainingChars < 20 
                      ? 'text-red-500' 
                      : remainingChars < 50 
                        ? 'text-yellow-500' 
                        : 'text-muted-foreground'
                  }`}
                >
                  {remainingChars}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3">
              <div className="flex space-x-1">
                {/* Add media, gif, poll, emoji buttons here if needed */}
              </div>
              
              <motion.div whileTap={{ scale: 0.95 }}>
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !content.trim() || charCount > maxLength}
                  className="bg-blue-500 hover:bg-blue-600 rounded-full px-4 py-2 text-sm font-bold"
                >
                  {isSubmitting ? 'Posting...' : 'Post'}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}