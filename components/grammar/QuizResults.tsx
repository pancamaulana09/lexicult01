"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { XPBadge } from "@/components/shared/XPBadge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Star, Target, TrendingUp, Share2, RotateCcw } from "lucide-react"
import { useState } from "react"

export function QuizResults({ result, quiz }: { result: any; quiz: any }) {
  const percentage = Math.round((result.score / result.total) * 100)
  const isPerfect = percentage === 100
  const isGood = percentage >= 70

  const [showShare, setShowShare] = useState(false)

  const getPerformanceMessage = () => {
    if (isPerfect) return "Perfect! You're a grammar master! 🏆"
    if (isGood) return "Great job! Keep up the excellent work! 🌟"
    return "Good effort! Practice makes perfect! 💪"
  }

  const getPerformanceColor = () => {
    if (isPerfect) return "text-yellow-600 dark:text-yellow-400"
    if (isGood) return "text-green-600 dark:text-green-400"
    return "text-blue-600 dark:text-blue-400"
  }

  const handleShare = async () => {
    const shareData = {
      title: `I scored ${percentage}% on ${quiz.title}!`,
      text: `I just completed a grammar quiz and scored ${percentage}% with ${result.xpEarned} XP earned!`,
      url: window.location.href
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(`${shareData.title} ${shareData.text} ${shareData.url}`)
        setShowShare(true)
        setTimeout(() => setShowShare(false), 2000)
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-0 shadow-2xl">
        <CardContent className="p-8 text-center space-y-8">
          {/* Celebration Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full shadow-lg"
          >
            <Trophy className="w-12 h-12 text-white" />
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Quiz Completed!
            </h2>
            <p className={`text-lg font-medium ${getPerformanceColor()}`}>
              {getPerformanceMessage()}
            </p>
          </motion.div>

          {/* Score Display */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            <div className="relative">
              <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                {percentage}%
              </div>
              <div className="text-xl text-gray-600 dark:text-gray-400">
                {result.score} out of {result.total} correct
              </div>
            </div>

            {/* Performance Badge */}
            <div className="flex justify-center">
              <Badge
                className={`px-4 py-2 text-sm font-semibold ${
                  isPerfect
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                    : isGood
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
                }`}
              >
                {isPerfect ? 'Perfect Score!' : isGood ? 'Well Done!' : 'Keep Practicing!'}
              </Badge>
            </div>
          </motion.div>

          {/* XP Reward */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="space-y-3"
          >
            <div className="flex justify-center">
              <XPBadge xp={result.xpEarned} large animated />
            </div>
            <p className="text-green-600 dark:text-green-400 font-semibold text-lg">
              +{result.xpEarned} XP Earned!
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-3 gap-4 py-4"
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {result.correctAnswers || result.score}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {result.xpEarned}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {percentage}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <Link href={`/dashboard/modules/grammar/${quiz.topic?.slug}`}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                <Target className="w-4 h-4 mr-2" />
                Continue Learning
              </Button>
            </Link>

            <Button
              variant="outline"
              size="lg"
              onClick={handleShare}
              className="border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 px-8"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Result
            </Button>
          </motion.div>

          {/* Share Success Message */}
          {showShare && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-sm text-green-600 dark:text-green-400 font-medium"
            >
              Result copied to clipboard! 📋
            </motion.div>
          )}

          {/* Back to Topics */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="pt-4 border-t border-gray-200 dark:border-gray-700"
          >
            <Link href={`/dashboard/modules/grammar`}>
              <Button variant="ghost" className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                ← Back to Grammar Topics
              </Button>
            </Link>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
