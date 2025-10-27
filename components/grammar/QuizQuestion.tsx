"use client"

import { motion } from "framer-motion"

export function QuizQuestion({ 
  question, 
  onAnswer, 
  selectedAnswer 
}: { 
  question: any, 
  onAnswer: (questionId: string, answer: string) => void,
  selectedAnswer?: string 
}) {
  return (
    <div className="space-y-6">
      {/* Question Text */}
      <h3 className="text-lg sm:text-xl font-semibold leading-snug">
        {question.question}
      </h3>

      {/* Hint (optional) */}
      {question.hint && (
        <p className="text-sm text-[--muted-foreground] bg-[--muted] px-3 py-2 rounded-lg">
          💡 {question.hint}
        </p>
      )}

      {/* Options */}
      <div className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option: string, index: number) => {
          const isSelected = selectedAnswer === option
          const optionId = `q-${question.id}-opt-${index}`

          return (
            <motion.label
              key={index}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all
                ${
                  isSelected
                    ? "border-[--primary] bg-[--primary]/10 shadow-sm"
                    : "border-[--border] hover:bg-[--muted]"
                }
              `}
              htmlFor={optionId}
            >
              <input
                id={optionId}
                type="radio"
                name={`question-${question.id}`}
                value={option}
                checked={isSelected}
                onChange={() => onAnswer(question.id, option)}
                className="sr-only"
              />
              <span
                className={`flex-1 text-sm sm:text-base ${
                  isSelected ? "font-medium text-[--foreground]" : "text-[--muted-foreground]"
                }`}
              >
                {option}
              </span>
              {/* Custom radio indicator */}
              <span
                className={`w-5 h-5 flex items-center justify-center rounded-full border transition-colors
                  ${
                    isSelected
                      ? "border-[--primary] bg-[--primary]"
                      : "border-[--border] bg-white"
                  }
                `}
              >
                {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
              </span>
            </motion.label>
          )
        })}
      </div>
    </div>
  )
}
