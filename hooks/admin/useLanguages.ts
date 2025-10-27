import { useState, useEffect, useCallback } from 'react'
import { AdminLanguageService } from '@/services/admin/language-service'
import { AdminLanguage, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export function useLanguages(initialParams: PaginationParams = {}) {
  const [languages, setLanguages] = useState<PaginatedResponse<AdminLanguage> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLanguages = useCallback(async (params: PaginationParams = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminLanguageService.getAllLanguages(params)
      setLanguages(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch languages')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLanguages(initialParams)
  }, [fetchLanguages, initialParams])

  return {
    languages,
    loading,
    error,
    refetch: fetchLanguages
  }
}

export function useLanguage(id: number | null) {
  const [language, setLanguage] = useState<AdminLanguage | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLanguage = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await AdminLanguageService.getLanguageById(id)
      setLanguage(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch language')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchLanguage()
  }, [fetchLanguage])

  return {
    language,
    loading,
    error,
    refetch: fetchLanguage
  }
}