"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Trophy, Target, TrendingUp, Calendar } from "lucide-react"

interface ProgressData {
  score: number
  completed: boolean
  attempts: number
  xpEarned: number
  lastReviewedAt?: Date
  nextReviewAt?: Date
  strength?: number
}

export function GrammarProgressTracker({ progress }: { progress?: ProgressData }) {
  if (!progress) {
    return (
      <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <CardContent className="p-6">
          <div className="text-center text-gray-500 dark:text-gray-400">
            <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No progress yet</p>
            <p className="text-sm">Complete this lesson to track your progress</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const strengthPercentage = progress.strength ? Math.min(progress.strength * 100, 100) : 0
  const daysUntilReview = progress.nextReviewAt
    ? Math.ceil((new Date(progress.nextReviewAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Your Progress
      </h3>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          <Card className="border border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
            <CardContent className="p-4 text-center">
              <Trophy className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                {progress.score}/10
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Score</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* XP Earned */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          <Card className="border border-green-200 dark:border-green-800 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                {progress.xpEarned}
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">XP Earned</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Attempts */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          <Card className="border border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20">
            <CardContent className="p-4 text-center">
              <Target className="w-8 h-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                {progress.attempts}
              </div>
              <div className="text-sm text-purple-600 dark:text-purple-400">Attempts</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Status */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.3 }}
        >
          <Card className={`border ${progress.completed ? 'border-green-200 dark:border-green-800 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'}`}>
            <CardContent className="p-4 text-center">
              <div className={`w-8 h-8 mx-auto mb-2 rounded-full flex items-center justify-center ${progress.completed ? 'bg-green-600' : 'bg-gray-400'}`}>
                <span className="text-white font-bold text-sm">
                  {progress.completed ? '✓' : '○'}
                </span>
              </div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {progress.completed ? 'Completed' : 'In Progress'}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Strength Progress */}
      {progress.strength !== undefined && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <Card className="border border-orange-200 dark:border-orange-800 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                  Knowledge Strength
                </span>
                <Badge variant="outline" className="text-orange-700 dark:text-orange-300 border-orange-300">
                  {Math.round(strengthPercentage)}%
                </Badge>
              </div>
              <Progress value={strengthPercentage} className="h-2 bg-orange-200 dark:bg-orange-800" />
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                Higher strength means better retention
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Next Review */}
      {daysUntilReview !== null && daysUntilReview > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.3 }}
        >
          <Card className="border border-indigo-200 dark:border-indigo-800 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                    Next Review
                  </p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">
                    {daysUntilReview === 1 ? 'Tomorrow' : `In ${daysUntilReview} days`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}