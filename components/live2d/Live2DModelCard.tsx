"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lock, Star, Trophy } from "lucide-react"

interface Live2DModel {
  id: string
  name: string
  modelPath: string
  thumbnail: string
  expressions: string[]
  motions: string[]
  level: number
  unlocked: boolean
}

interface Live2DModelCardProps {
  model: Live2DModel
  isSelected: boolean
  userLevel: number
  onSelect: (modelId: string) => void
}

export function Live2DModelCard({
  model,
  isSelected,
  userLevel,
  onSelect
}: Live2DModelCardProps) {
  const canUnlock = userLevel >= model.level
  const isLocked = !model.unlocked && !canUnlock

  const handleClick = () => {
    if (isLocked) return
    onSelect(model.id)
  }

  return (
    <motion.div
      whileHover={!isLocked ? { scale: 1.02 } : {}}
      whileTap={!isLocked ? { scale: 0.98 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Card
        className={`cursor-pointer transition-all duration-200 ${
          isSelected
            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
            : isLocked
            ? "opacity-60 cursor-not-allowed"
            : "hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-800/50"
        }`}
        onClick={handleClick}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            {/* Thumbnail */}
            <div className="relative">
              <div className={`w-12 h-12 rounded-full overflow-hidden ${
                model.thumbnail
                  ? "bg-cover bg-center"
                  : "bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center"
              }`} style={model.thumbnail ? { backgroundImage: `url(${model.thumbnail})` } : {}}>
                {!model.thumbnail && (
                  <span className="text-white font-bold text-sm">
                    {model.name[0]}
                  </span>
                )}
              </div>

              {/* Lock overlay */}
              {isLocked && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center">
                  <Lock className="w-3 h-3 text-white" />
                </div>
              )}

              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <Star className="w-3 h-3 text-white fill-current" />
                </div>
              )}
            </div>

            {/* Model info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className={`font-semibold truncate ${
                  isLocked ? "text-gray-500" : "text-gray-900 dark:text-white"
                }`}>
                  {model.name}
                </h4>
                {model.unlocked && (
                  <Trophy className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                )}
              </div>

              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    isLocked ? "border-gray-400 text-gray-400" : ""
                  }`}
                >
                  Lv. {model.level}
                </Badge>

                {isLocked && (
                  <Badge variant="secondary" className="text-xs">
                    Locked
                  </Badge>
                )}

                {!isLocked && !model.unlocked && (
                  <Badge variant="default" className="text-xs bg-green-500">
                    Unlockable
                  </Badge>
                )}
              </div>

              {/* Model stats */}
              <div className="flex gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                <span>{model.expressions.length} expressions</span>
                <span>{model.motions.length} motions</span>
              </div>
            </div>
          </div>

          {/* Progress indicator for unlockable models */}
          {!model.unlocked && canUnlock && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-green-600 dark:text-green-400 mb-1">
                <span>Ready to unlock!</span>
                <span>{userLevel}/{model.level}</span>
              </div>
              <div className="w-full bg-green-200 dark:bg-green-800 rounded-full h-1">
                <div
                  className="bg-green-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${(userLevel / model.level) * 100}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Lock message */}
          {isLocked && (
            <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Reach level {model.level} to unlock this model
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}