"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Volume2, VolumeX, ChevronDown, ChevronUp } from "lucide-react"

interface Example {
  id: string
  sentence: string
  translation: string
  type?: string
  audioUrl?: string
  explanation?: string
}

export function GrammarExamples({ examples }: { examples: Example[] }) {
  const [expandedExample, setExpandedExample] = useState<string | null>(null)
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)

  const toggleExample = (exampleId: string) => {
    setExpandedExample(expandedExample === exampleId ? null : exampleId)
  }

  const playAudio = async (audioUrl: string, exampleId: string) => {
    if (!audioUrl) return

    try {
      setPlayingAudio(exampleId)
      const audio = new Audio(audioUrl)
      audio.onended = () => setPlayingAudio(null)
      await audio.play()
    } catch (error) {
      console.error("Failed to play audio:", error)
      setPlayingAudio(null)
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Examples
      </h3>

      <div className="space-y-3">
        {examples.map((example, index) => (
          <motion.div
            key={example.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
          >
            <Card className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Original sentence */}
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-medium text-gray-900 dark:text-white">
                        {example.sentence}
                      </span>
                      {example.audioUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => playAudio(example.audioUrl!, example.id)}
                          disabled={playingAudio === example.id}
                          className="p-1 h-8 w-8"
                        >
                          {playingAudio === example.id ? (
                            <VolumeX className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Volume2 className="w-4 h-4 text-blue-500" />
                          )}
                        </Button>
                      )}
                    </div>

                    {/* Translation */}
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      {example.translation}
                    </p>

                    {/* Type badge */}
                    {example.type && (
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full mb-2">
                        {example.type}
                      </span>
                    )}
                  </div>

                  {/* Expand button */}
                  {example.explanation && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExample(example.id)}
                      className="p-1 h-8 w-8 ml-2"
                    >
                      {expandedExample === example.id ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </Button>
                  )}
                </div>

                {/* Expanded explanation */}
                <AnimatePresence>
                  {expandedExample === example.id && example.explanation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
                    >
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {example.explanation}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}