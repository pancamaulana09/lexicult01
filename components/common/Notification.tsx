"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle, AlertCircle, Info, Trophy, Star } from "lucide-react"
import { XPBadge } from "@/components/shared/XPBadge"

interface NotificationProps {
  id: string
  type: 'success' | 'error' | 'info' | 'achievement'
  title: string
  message?: string
  xp?: number
  duration?: number
  onClose: (id: string) => void
}

export function Notification({
  id,
  type,
  title,
  message,
  xp,
  duration = 5000,
  onClose
}: NotificationProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => onClose(id), 300) // Wait for exit animation
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [duration, id, onClose])

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <AlertCircle className="w-6 h-6 text-red-500" />
      case 'achievement':
        return <Trophy className="w-6 h-6 text-yellow-500" />
      default:
        return <Info className="w-6 h-6 text-blue-500" />
    }
  }

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      case 'achievement':
        return 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800'
      default:
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
    }
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 300, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 300, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={`fixed top-4 right-4 z-50 max-w-sm w-full ${getBgColor()} border rounded-lg shadow-lg`}
        >
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {getIcon()}
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                  {title}
                </h4>

                {message && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {message}
                  </p>
                )}

                {xp && (
                  <div className="mt-2">
                    <XPBadge xp={xp} showIcon={false} />
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setIsVisible(false)
                  setTimeout(() => onClose(id), 300)
                }}
                className="flex-shrink-0 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Notification Manager Hook
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationProps[]>([])

  const addNotification = (notification: Omit<NotificationProps, 'id' | 'onClose'>) => {
    const id = Date.now().toString()
    const newNotification: NotificationProps = {
      ...notification,
      id,
      onClose: (notificationId) => {
        setNotifications(prev => prev.filter(n => n.id !== notificationId))
      }
    }

    setNotifications(prev => [...prev, newNotification])

    // Auto-remove after duration if specified
    if (notification.duration !== 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id))
      }, notification.duration || 5000)
    }
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const clearAll = () => {
    setNotifications([])
  }

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll
  }
}

// Achievement Notification Helper
export function showAchievementNotification(
  addNotification: (notification: Omit<NotificationProps, 'id' | 'onClose'>) => void,
  title: string,
  message: string,
  xp?: number
) {
  addNotification({
    type: 'achievement',
    title,
    message,
    xp,
    duration: 7000 // Longer duration for achievements
  })
}

// XP Reward Notification Helper
export function showXPRewardNotification(
  addNotification: (notification: Omit<NotificationProps, 'id' | 'onClose'>) => void,
  xp: number,
  context: string = 'activity'
) {
  addNotification({
    type: 'success',
    title: `XP Earned!`,
    message: `You gained ${xp} XP from ${context}`,
    xp,
    duration: 4000
  })
}
