export function calculateQuizXP(
  questions: any[],
  answers: { questionId: string; answer: string }[],
  timeTaken: number
): number {
  let totalXP = 0
  
  // Base XP per correct answer
  const baseXP = 10
  
  // Calculate correct answers
  for (const answer of answers) {
    const question = questions.find(q => q.id === answer.questionId)
    if (question && question.answer === answer.answer) {
      // Apply difficulty multiplier
      let multiplier = 1
      switch(question.difficulty) {
        case 'EASY': multiplier = 1; break
        case 'MEDIUM': multiplier = 1.5; break
        case 'HARD': multiplier = 2; break
        default: multiplier = 1
      }
      
      totalXP += baseXP * multiplier
    }
  }
  
  // Minimum XP per quiz
  if (totalXP < 20) totalXP = 20
  // Maximum XP per quiz
  if (totalXP > 200) totalXP = 200
  
  return Math.round(totalXP)
}