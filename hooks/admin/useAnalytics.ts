import { useState, useEffect, useCallback } from 'react'
import { AdminAnalyticsService } from '@/services/admin/analytics-service'
import { AdminAnalytics } from '@/lib/types/admin'

export function useAnalytics() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminAnalyticsService.getAnalytics()
      setAnalytics(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  return {
    analytics,
    loading,
    error,
    refetch: fetchAnalytics
  }
}

export function useGrowthData(days = 30) {
  const [growthData, setGrowthData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGrowthData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminAnalyticsService.getGrowthData(days)
      setGrowthData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch growth data')
    } finally {
      setLoading(false)
    }
  }, [days])

  useEffect(() => {
    fetchGrowthData()
  }, [fetchGrowthData])

  return {
    growthData,
    loading,
    error,
    refetch: fetchGrowthData
  }
}