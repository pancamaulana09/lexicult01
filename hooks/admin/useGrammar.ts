import { useState, useEffect, useCallback } from 'react'
import { AdminGrammarService } from '@/services/admin/grammar-service'
import { AdminGrammarTopic, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export function useGrammarTopics(initialParams: PaginationParams = {}) {
  const [grammarTopics, setGrammarTopics] = useState<PaginatedResponse<AdminGrammarTopic> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGrammarTopics = useCallback(async (params: PaginationParams = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminGrammarService.getAllGrammarTopics(params)
      setGrammarTopics(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch grammar topics')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGrammarTopics(initialParams)
  }, [fetchGrammarTopics, initialParams])

  return {
    grammarTopics,
    loading,
    error,
    refetch: fetchGrammarTopics
  }
}

export function useGrammarTopic(id: string | null) {
  const [grammarTopic, setGrammarTopic] = useState<AdminGrammarTopic | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchGrammarTopic = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await AdminGrammarService.getGrammarTopicById(id)
      setGrammarTopic(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch grammar topic')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchGrammarTopic()
  }, [fetchGrammarTopic])

  return {
    grammarTopic,
    loading,
    error,
    refetch: fetchGrammarTopic
  }
}