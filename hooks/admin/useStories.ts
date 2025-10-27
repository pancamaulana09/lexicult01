import { useState, useEffect, useCallback, useRef } from 'react'
import { AdminStoryService } from '@/services/admin/story-service'
import { AdminStory, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

/**
 * Hook for fetching paginated list of stories
 */
export function useStories(initialParams: PaginationParams = {}) {
  const [stories, setStories] = useState<PaginatedResponse<AdminStory> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const fetchStories = useCallback(
    async (params: PaginationParams = {}) => {
      abortRef.current?.abort() // cancel previous request
      const controller = new AbortController()
      abortRef.current = controller

      try {
        setLoading(true)
        setError(null)
        const data = await AdminStoryService.getAllStories(params)
        if (!controller.signal.aborted) {
          setStories(data)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Failed to fetch stories')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    },
    []
  )

  useEffect(() => {
    fetchStories(initialParams)
    return () => abortRef.current?.abort()
    // Stringify prevents infinite loops if parent recreates object
  }, [fetchStories, JSON.stringify(initialParams)])

  return {
    stories,
    loading,
    error,
    isEmpty: !loading && !error && stories?.data.length === 0,
    refetch: fetchStories
  }
}

/**
 * Hook for fetching a single story by id
 */
export function useStory(id: string | null) {
  const [story, setStory] = useState<AdminStory | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const fetchStory = useCallback(async () => {
    if (!id) {
      setStory(null)
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      setLoading(true)
      setError(null)
      const data = await AdminStoryService.getStoryById(id)
      if (!controller.signal.aborted) {
        setStory(data)
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Failed to fetch story')
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
      }
    }
  }, [id])

  useEffect(() => {
    fetchStory()
    return () => abortRef.current?.abort()
  }, [fetchStory])

  return {
    story,
    loading,
    error,
    notFound: !loading && !error && story === null && !!id,
    refetch: fetchStory
  }
}

/**
 * Hook for fetching a single story by slug
 */
export function useStoryBySlug(slug: string | null) {
  const [story, setStory] = useState<AdminStory | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const fetchStory = useCallback(async () => {
    if (!slug) {
      setStory(null)
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      setLoading(true)
      setError(null)
      const data = await AdminStoryService.getStoryBySlug(slug)
      if (!controller.signal.aborted) {
        setStory(data)
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Failed to fetch story')
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
      }
    }
  }, [slug])

  useEffect(() => {
    fetchStory()
    return () => abortRef.current?.abort()
  }, [fetchStory])

  return {
    story,
    loading,
    error,
    notFound: !loading && !error && story === null && !!slug,
    refetch: fetchStory
  }
}
