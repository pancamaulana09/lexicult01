import { useState, useEffect } from 'react'

export function useGrammarTopic(slug: string, userId: string | number) {
  const [topic, setTopic] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const response = await fetch(`/api/grammar/${slug}?userId=${userId}`)
        const data = await response.json()
        setTopic(data)
      } catch (err) {
        setError('Failed to fetch grammar topic')
      } finally {
        setLoading(false)
      }
    }

    if (slug && userId) {
      fetchTopic()
    } else {
      setLoading(false)
    }
  }, [slug, userId])

  return { topic, loading, error }
}