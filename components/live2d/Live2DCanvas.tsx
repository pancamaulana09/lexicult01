"use client"

import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react"
import { motion } from "framer-motion"

export interface Live2DModel {
  id: string
  name: string
  modelPath: string
  expressions: string[]
  motions: string[]
}

export interface Live2DCanvasRef {
  loadModel: (model: Live2DModel) => Promise<void>
  setExpression: (expression: string) => void
  startMotion: (motion: string) => void
  setScale: (scale: number) => void
  setOpacity: (opacity: number) => void
  setPosition: (x: number, y: number) => void
  hitTest: (x: number, y: number) => void
  dispose: () => void
}

interface Live2DCanvasProps {
  className?: string
  onModelLoaded?: () => void
  onModelError?: (error: string) => void
  onInteraction?: (type: string, data?: any) => void
}

export const Live2DCanvas = forwardRef<Live2DCanvasRef, Live2DCanvasProps>(
  ({ className = "", onModelLoaded, onModelError, onInteraction }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isInitialized, setIsInitialized] = useState(false)
    const [currentModel, setCurrentModel] = useState<Live2DModel | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    // Live2D instance (mock for now)
    const live2dInstance = useRef<any>(null)

    // Initialize Live2D Framework
    useEffect(() => {
      const initializeFramework = async () => {
        try {
          // In a real implementation, this would initialize the Cubism Framework
          // await CubismFramework.initialize()

          setIsInitialized(true)
          console.log("Live2D Framework initialized successfully")
        } catch (error) {
          console.error("Failed to initialize Live2D Framework:", error)
          onModelError?.("Failed to initialize Live2D Framework")
        }
      }

      initializeFramework()

      return () => {
        // Cleanup
        dispose()
        // CubismFramework.dispose()
      }
    }, [onModelError])

    // Load Live2D model
    const loadModel = useCallback(async (model: Live2DModel) => {
      if (!isInitialized || !canvasRef.current) {
        throw new Error("Live2D Framework not initialized or canvas not available")
      }

      setIsLoading(true)
      setCurrentModel(model)

      try {
        // Load actual Live2D model using the Live2DManager
        const { Live2DManager: Live2DManagerClass } = await import('@/lib/live2d/Live2DManager')

        const live2dManager = new Live2DManagerClass()
        const canvasSuccess = live2dManager.setCanvas(canvasRef.current)
        if (!canvasSuccess) {
          throw new Error('Failed to setup canvas for Live2D')
        }

        // Load the model
        const modelConfig = {
          id: model.id,
          name: model.name,
          modelPath: model.modelPath,
          expressions: model.expressions,
          motions: model.motions,
          level: 1,
          unlocked: true
        }
        const modelSuccess = await live2dManager.loadModel(modelConfig)
        if (!modelSuccess) {
          throw new Error('Failed to load Live2D model')
        }

        // Store manager instance
        live2dInstance.current = live2dManager

        onModelLoaded?.()
        console.log(`Successfully loaded Live2D model: ${model.name}`)
      } catch (error) {
        console.error("Failed to load Live2D model:", error)
        onModelError?.(`Failed to load model: ${model.name}`)
        throw error
      } finally {
        setIsLoading(false)
      }
    }, [isInitialized, onModelLoaded, onModelError, onInteraction])

    // Expression control
    const setExpression = useCallback((expression: string) => {
      if (live2dInstance.current && currentModel?.expressions.includes(expression)) {
        live2dInstance.current.setExpression(expression)
      }
    }, [currentModel])

    // Motion control
    const startMotion = useCallback((motion: string) => {
      if (live2dInstance.current && currentModel?.motions.includes(motion)) {
        live2dInstance.current.startMotion(motion)
      }
    }, [currentModel])

    // Scale control
    const setScale = useCallback((scale: number) => {
      if (live2dInstance.current) {
        live2dInstance.current.setScale(scale)
      }
    }, [])

    // Opacity control
    const setOpacity = useCallback((opacity: number) => {
      if (live2dInstance.current) {
        live2dInstance.current.setOpacity(opacity)
      }
    }, [])

    // Position control
    const setPosition = useCallback((x: number, y: number) => {
      if (live2dInstance.current) {
        live2dInstance.current.setPosition(x, y)
      }
    }, [])

    // Hit test
    const hitTest = useCallback((x: number, y: number) => {
      if (live2dInstance.current) {
        live2dInstance.current.hitTest(x, y)
      }
    }, [])

    // Dispose
    const dispose = useCallback(() => {
      if (live2dInstance.current) {
        live2dInstance.current.dispose()
        live2dInstance.current = null
      }
      setCurrentModel(null)
    }, [])

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      loadModel,
      setExpression,
      startMotion,
      setScale,
      setOpacity,
      setPosition,
      hitTest,
      dispose
    }), [loadModel, setExpression, startMotion, setScale, setOpacity, setPosition, hitTest, dispose])

    // Handle canvas click
    const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!canvasRef.current) return

      const rect = canvasRef.current.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Convert to Live2D coordinates (-1 to 1)
      const live2dX = (x / rect.width) * 2 - 1
      const live2dY = -((y / rect.height) * 2 - 1)

      hitTest(live2dX, live2dY)
    }, [hitTest])

    return (
      <div className={`relative ${className}`}>
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-pointer bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg"
          onClick={handleCanvasClick}
        />

        {/* Loading overlay */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center"
          >
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-lg font-medium">Loading {currentModel?.name}...</p>
            </div>
          </motion.div>
        )}

        {/* Placeholder content when no model is loaded */}
        {!currentModel && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">?</span>
              </div>
              <p className="text-lg font-medium">Select a Live2D model</p>
              <p className="text-sm">Click on a model from the sidebar to get started</p>
            </div>
          </div>
        )}
      </div>
    )
  }
)

Live2DCanvas.displayName = "Live2DCanvas"