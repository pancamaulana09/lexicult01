import { useState, useEffect, useCallback } from 'react'
import { AdminUserService } from '@/services/admin/user-service'
import { AdminUser, PaginatedResponse, PaginationParams } from '@/lib/types/admin'

export function useUsers(initialParams: PaginationParams = {}) {
  const [users, setUsers] = useState<PaginatedResponse<AdminUser> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async (params: PaginationParams = {}) => {
    try {
      setLoading(true)
      setError(null)
      const data = await AdminUserService.getAllUsers(params)
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers(initialParams)
  }, [fetchUsers, initialParams])

  return {
    users,
    loading,
    error,
    refetch: fetchUsers
  }
}

export function useUser(id: number | null) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await AdminUserService.getUserById(id)
      setUser(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  return {
    user,
    loading,
    error,
    refetch: fetchUser
  }
}