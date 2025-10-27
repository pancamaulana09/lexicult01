import { useState, useEffect, useCallback } from 'react'
import { AdminPostService } from '@/services/admin/post-service'
import { AdminPost, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export function usePosts(initialParams: PaginationParams = {}) {
  const [posts, setPosts] = useState<PaginatedResponse<AdminPost> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPosts = useCallback(async (params: PaginationParams = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminPostService.getAllPosts(params)
      setPosts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts(initialParams)
  }, [fetchPosts, initialParams])

  return {
    posts,
    loading,
    error,
    refetch: fetchPosts
  }
}

export function usePost(id: string | null) {
  const [post, setPost] = useState<AdminPost | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPost = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await AdminPostService.getPostById(id)
      setPost(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch post')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchPost()
  }, [fetchPost])

  return {
    post,
    loading,
    error,
    refetch: fetchPost
  }
}