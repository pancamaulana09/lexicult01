"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { QuizQuestion } from "./QuizQuestion"
import { QuizProgress } from "./QuizProgress"
import { QuizResults } from "./QuizResults"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, RotateCcw, Play } from "lucide-react"
import { useRouter } from "next/navigation"

export function QuizComponent({
  quiz,
  userId,
  onComplete
}: {
  quiz: any;
  userId: number;
  onComplete?: () => void
}) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<{ [key: string]: string }>({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null)
  const [showHint, setShowHint] = useState(false)

  const router = useRouter()

  const currentQ = useMemo(() => quiz.questions[currentQuestion], [quiz, currentQuestion])
  const progress = useMemo(
    () => ((currentQuestion + 1) / quiz.questions.length) * 100,
    [currentQuestion, quiz.questions.length]
  )

  // Timer
  useEffect(() => {
    if (!currentQ?.timeLimit) return setTimeRemaining(null)
    setTimeRemaining(currentQ.timeLimit)

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer)
          if (currentQuestion < quiz.questions.length - 1) {
            setCurrentQuestion((prev) => prev + 1)
          } else {
            handleSubmit()
          }
          return null
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [currentQ, currentQuestion, quiz.questions])

  const handleAnswer = useCallback(
    (questionId: string, answer: string) => {
      setAnswers((prev) => ({ ...prev, [questionId]: answer }))
      if (currentQ?.type !== "MULTIPLE_CHOICE" && currentQuestion < quiz.questions.length - 1) {
        setTimeout(() => setCurrentQuestion((prev) => prev + 1), 500)
      }
    },
    [currentQ, currentQuestion, quiz.questions.length]
  )

  const handleSubmit = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/grammar/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          quizId: quiz.id,
          answers: Object.entries(answers).map(([questionId, answer]) => ({
            questionId,
            answer,
          })),
        }),
      })

      const data = await response.json()
      setResult(data)
      setSubmitted(true)

      // ✅ Call onComplete callback and redirect after 2s
      setTimeout(() => {
        onComplete?.()
        router.push(`/dashboard/modules/grammar/${quiz.topic.slug}/results`)
      }, 2000)
    } catch (error) {
      console.error("Failed to submit quiz:", error)
    } finally {
      setLoading(false)
    }
  }, [answers, quiz.id, userId, router, quiz.topic?.slug])

  const handleRestart = useCallback(() => {
    setCurrentQuestion(0)
    setAnswers({})
    setSubmitted(false)
    setResult(null)
    setShowHint(false)
  }, [])

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center"
      >
        {result && <QuizResults result={result} quiz={quiz} />}
        
        <div className="mt-8 flex justify-center">
          <Button onClick={handleRestart} className="bg-[--primary] text-[--primary-foreground]">
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </motion.div>
    )
  }

  // Normal quiz rendering ...
  return (
    <div className="max-w-2xl mx-auto flex flex-col min-h-[80vh]">
      <QuizProgress progress={progress} current={currentQuestion + 1} total={quiz.questions.length} />

      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ?.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="border-[--border] bg-[--card] shadow-xl">
              <CardContent className="p-6 sm:p-10 flex flex-col gap-4">
                {/* Timer + Hint */}
                <div className="flex justify-between items-center mb-4">
                  {timeRemaining !== null && (
                    <motion.div
                      className="flex items-center gap-2 px-3 py-1 bg-[--accent] rounded-full"
                      animate={timeRemaining < 10 ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ repeat: timeRemaining < 10 ? Infinity : 0, duration: 0.5 }}
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${
                          timeRemaining < 10 ? "bg-red-500 animate-pulse" : "bg-[--primary]"
                        }`}
                      />
                      <span
                        className={`font-medium ${
                          timeRemaining < 10 ? "text-red-600" : "text-[--foreground]"
                        }`}
                      >
                        {Math.floor(timeRemaining / 60)}:
                        {(timeRemaining % 60).toString().padStart(2, "0")}
                      </span>
                    </motion.div>
                  )}

                  {currentQ?.hint && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHint(!showHint)}
                      className="border-[--border] bg-[--background]"
                    >
                      {showHint ? "Hide Hint" : "Show Hint"}
                    </Button>
                  )}
                </div>

                <QuizQuestion
                  question={currentQ}
                  onAnswer={handleAnswer}
                  selectedAnswer={answers[currentQ?.id]}
                />
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="sticky bottom-0 bg-[--background] py-4 mt-6 border-t border-[--border]">
        <div className="flex justify-between items-center gap-2">
          <Button
            onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
            variant="outline"
            className="border-[--border]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline ml-2">Previous</span>
          </Button>

          {currentQuestion < quiz.questions.length - 1 ? (
            <Button
              onClick={() => setCurrentQuestion((prev) => prev + 1)}
              disabled={!answers[currentQ?.id]}
              className="bg-[--primary] text-[--primary-foreground]"
            >
              Next <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading || Object.keys(answers).length !== quiz.questions.length}
              className="bg-[--chart-2] text-[--primary-foreground]"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </div>
              ) : (
                <div className="flex items-center">
                  <Play className="h-4 w-4 mr-2" />
                  Submit Quiz
                </div>
              )}
            </Button>
          )}
        </div>

        <div className="sm:hidden text-center text-xs text-[--muted-foreground] mt-2">
          Question {currentQuestion + 1} of {quiz.questions.length}
        </div>
      </div>
    </div>
  )
}
