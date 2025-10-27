"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Trophy, Star, Zap } from "lucide-react"

interface XPBadgeProps {
  xp: number
  large?: boolean
  animated?: boolean
  showIcon?: boolean
}

export function XPBadge({ xp, large = false, animated = false, showIcon = true }: XPBadgeProps) {
  const size = large ? "text-2xl" : "text-lg"
  const iconSize = large ? "w-6 h-6" : "w-4 h-4"

  const badgeVariants = {
    initial: { scale: 1 },
    animate: animated ? {
      scale: [1, 1.2, 1],
      transition: {
        duration: 0.6,
        repeat: Infinity,
        repeatType: "reverse" as const
      }
    } : { scale: 1 }
  }

  return (
    <motion.div
      variants={badgeVariants}
      initial="initial"
      animate="animate"
      className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full font-bold shadow-lg"
    >
      {showIcon && <Zap className={iconSize} />}
      <span className={size}>{xp}</span>
      <span className="text-xs font-medium">XP</span>
    </motion.div>
  )
}

// Animated XP counter for rewards
export function XPIncrement({ from, to, duration = 1000 }: { from: number; to: number; duration?: number }) {
  const [current, setCurrent] = useState(from)

  useEffect(() => {
    const increment = to - from
    const steps = 60 // 60 FPS
    const stepDuration = duration / steps
    const stepValue = increment / steps

    let currentStep = 0
    const timer = setInterval(() => {
      currentStep++
      setCurrent(Math.round(from + stepValue * currentStep))

      if (currentStep >= steps) {
        clearInterval(timer)
        setCurrent(to)
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [from, to, duration])

  return <XPBadge xp={current} animated />
}

// XP reward modal/popover
export function XPRewardModal({
  xp,
  title,
  description,
  onClose
}: {
  xp: number
  title: string
  description: string
  onClose: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm mx-4 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Trophy className="w-10 h-10 text-white" />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-bold text-gray-900 dark:text-white mb-2"
        >
          {title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-gray-600 dark:text-gray-400 mb-6"
        >
          {description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <XPBadge xp={xp} large animated />
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={onClose}
          className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Continue
        </motion.button>
      </motion.div>
    </motion.div>
  )
}