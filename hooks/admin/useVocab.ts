import { useState, useEffect, useCallback } from 'react'
import { AdminVocabService } from '@/services/admin/vocab-service'
import { AdminVocabWord, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export function useVocabWords(initialParams: PaginationParams = {}) {
  const [vocabWords, setVocabWords] = useState<PaginatedResponse<AdminVocabWord> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVocabWords = useCallback(async (params: PaginationParams = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminVocabService.getAllVocabWords(params)
      setVocabWords(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vocabulary words')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVocabWords(initialParams)
  }, [fetchVocabWords, initialParams])

  return {
    vocabWords,
    loading,
    error,
    refetch: fetchVocabWords
  }
}

export function useVocabWord(id: string | null) {
  const [vocabWord, setVocabWord] = useState<AdminVocabWord | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchVocabWord = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await AdminVocabService.getVocabWordById(id)
      setVocabWord(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vocabulary word')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchVocabWord()
  }, [fetchVocabWord])

  return {
    vocabWord,
    loading,
    error,
    refetch: fetchVocabWord
  }
}