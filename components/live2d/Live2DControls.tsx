"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw, Settings, Eye, Move, Zap } from "lucide-react"

interface Live2DModel {
  expressions: string[]
  motions: string[]
}

interface Live2DControlsProps {
  model: Live2DModel | null
  isPlaying: boolean
  currentExpression: string
  currentMotion: string
  scale: number
  opacity: number
  position: { x: number; y: number }
  onPlayPause: () => void
  onExpressionChange: (expression: string) => void
  onMotionChange: (motion: string) => void
  onScaleChange: (scale: number) => void
  onOpacityChange: (opacity: number) => void
  onPositionChange: (axis: 'x' | 'y', value: number) => void
  onReset: () => void
}

export function Live2DControls({
  model,
  isPlaying,
  currentExpression,
  currentMotion,
  scale,
  opacity,
  position,
  onPlayPause,
  onExpressionChange,
  onMotionChange,
  onScaleChange,
  onOpacityChange,
  onPositionChange,
  onReset
}: Live2DControlsProps) {
  const [activeTab, setActiveTab] = useState<'expressions' | 'motions' | 'settings'>('expressions')

  const tabs = [
    { id: 'expressions' as const, label: 'Expressions', icon: Eye },
    { id: 'motions' as const, label: 'Motions', icon: Move },
    { id: 'settings' as const, label: 'Settings', icon: Settings }
  ]

  return (
    <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-0 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Live2D Controls</span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={isPlaying ? "default" : "outline"}
              onClick={onPlayPause}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button size="sm" variant="outline" onClick={onReset}>
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Tab Navigation */}
        <div className="flex gap-1 mb-6 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'expressions' && model && (
            <motion.div
              key="expressions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Current: </span>
                  <Badge variant="outline" className="capitalize">
                    {currentExpression}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {model.expressions.map((expression) => (
                    <Button
                      key={expression}
                      variant={currentExpression === expression ? "default" : "outline"}
                      size="sm"
                      onClick={() => onExpressionChange(expression)}
                      className="capitalize text-xs"
                    >
                      {expression}
                    </Button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'motions' && model && (
            <motion.div
              key="motions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Move className="w-4 h-4 text-green-500" />
                  <span className="font-medium">Current: </span>
                  <Badge variant="outline" className="capitalize">
                    {currentMotion.replace('_', ' ')}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {model.motions.map((motion) => (
                    <Button
                      key={motion}
                      variant={currentMotion === motion ? "default" : "outline"}
                      size="sm"
                      onClick={() => onMotionChange(motion)}
                      className="capitalize text-xs"
                    >
                      {motion.replace('_', ' ')}
                    </Button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-6">
                {/* Scale */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-purple-500" />
                    <label className="text-sm font-medium">
                      Scale: {scale.toFixed(1)}x
                    </label>
                  </div>
                  <Slider
                    value={[scale]}
                    onValueChange={(value) => onScaleChange(value[0])}
                    min={0.5}
                    max={2}
                    step={0.1}
                    className="w-full"
                  />
                </div>

                {/* Opacity */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Eye className="w-4 h-4 text-blue-500" />
                    <label className="text-sm font-medium">
                      Opacity: {Math.round(opacity * 100)}%
                    </label>
                  </div>
                  <Slider
                    value={[opacity]}
                    onValueChange={(value) => onOpacityChange(value[0])}
                    min={0.1}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                </div>

                {/* Position X */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Move className="w-4 h-4 text-green-500" />
                    <label className="text-sm font-medium">
                      Position X: {position.x}px
                    </label>
                  </div>
                  <Slider
                    value={[position.x]}
                    onValueChange={(value) => onPositionChange('x', value[0])}
                    min={-100}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>

                {/* Position Y */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Move className="w-4 h-4 text-green-500" />
                    <label className="text-sm font-medium">
                      Position Y: {position.y}px
                    </label>
                  </div>
                  <Slider
                    value={[position.y]}
                    onValueChange={(value) => onPositionChange('y', value[0])}
                    min={-100}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}