"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { Live2DCanvasRef } from '@/components/live2d/Live2DCanvas'

interface Live2DModel {
  id: string
  name: string
  modelPath: string
  expressions: string[]
  motions: string[]
  level: number
  unlocked: boolean
}

interface Live2DState {
  model: Live2DModel | null
  isLoading: boolean
  isPlaying: boolean
  currentExpression: string
  currentMotion: string
  scale: number
  position: { x: number; y: number }
  opacity: number
  error: string | null
}

interface UseLive2DReturn {
  state: Live2DState
  canvasRef: React.RefObject<Live2DCanvasRef | null>
  loadModel: (model: Live2DModel) => Promise<void>
  setExpression: (expression: string) => void
  startMotion: (motion: string) => void
  setScale: (scale: number) => void
  setOpacity: (opacity: number) => void
  setPosition: (axis: 'x' | 'y', value: number) => void
  togglePlayPause: () => void
  reset: () => void
  dispose: () => void
}

export function useLive2D(): UseLive2DReturn {
  const canvasRef = useRef<Live2DCanvasRef>(null)

  const [state, setState] = useState<Live2DState>({
    model: null,
    isLoading: false,
    isPlaying: false,
    currentExpression: "idle",
    currentMotion: "idle",
    scale: 1,
    position: { x: 0, y: 0 },
    opacity: 1,
    error: null
  })

  // Load Live2D model
  const loadModel = useCallback(async (model: Live2DModel) => {
    if (!canvasRef.current) {
      throw new Error("Canvas reference not available")
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      await canvasRef.current.loadModel(model)
      setState(prev => ({
        ...prev,
        model,
        isLoading: false,
        isPlaying: true,
        currentExpression: "idle",
        currentMotion: "idle"
      }))
    } catch (error) {
      console.error("Failed to load Live2D model:", error)
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load model"
      }))
      throw error
    }
  }, [])

  // Set expression
  const setExpression = useCallback((expression: string) => {
    if (canvasRef.current && state.model?.expressions.includes(expression)) {
      canvasRef.current.setExpression(expression)
      setState(prev => ({ ...prev, currentExpression: expression }))
    }
  }, [state.model])

  // Start motion
  const startMotion = useCallback((motion: string) => {
    if (canvasRef.current && state.model?.motions.includes(motion)) {
      canvasRef.current.startMotion(motion)
      setState(prev => ({ ...prev, currentMotion: motion }))
    }
  }, [state.model])

  // Set scale
  const setScale = useCallback((scale: number) => {
    if (canvasRef.current) {
      canvasRef.current.setScale(scale)
      setState(prev => ({ ...prev, scale }))
    }
  }, [])

  // Set opacity
  const setOpacity = useCallback((opacity: number) => {
    if (canvasRef.current) {
      canvasRef.current.setOpacity(opacity)
      setState(prev => ({ ...prev, opacity }))
    }
  }, [])

  // Set position
  const setPosition = useCallback((axis: 'x' | 'y', value: number) => {
    if (canvasRef.current) {
      const newPosition = { ...state.position, [axis]: value }
      canvasRef.current.setPosition(newPosition.x, newPosition.y)
      setState(prev => ({ ...prev, position: newPosition }))
    }
  }, [state.position])

  // Toggle play/pause
  const togglePlayPause = useCallback(() => {
    setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }))
  }, [])

  // Reset to defaults
  const reset = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentExpression: "idle",
      currentMotion: "idle",
      scale: 1,
      position: { x: 0, y: 0 },
      opacity: 1
    }))

    if (canvasRef.current) {
      canvasRef.current.setExpression("idle")
      canvasRef.current.startMotion("idle")
      canvasRef.current.setScale(1)
      canvasRef.current.setOpacity(1)
      canvasRef.current.setPosition(0, 0)
    }
  }, [])

  // Dispose model
  const dispose = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.dispose()
    }
    setState({
      model: null,
      isLoading: false,
      isPlaying: false,
      currentExpression: "idle",
      currentMotion: "idle",
      scale: 1,
      position: { x: 0, y: 0 },
      opacity: 1,
      error: null
    })
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      dispose()
    }
  }, [dispose])

  return {
    state,
    canvasRef,
    loadModel,
    setExpression,
    startMotion,
    setScale,
    setOpacity,
    setPosition,
    togglePlayPause,
    reset,
    dispose
  }
}