import { Question, ShuffleLog } from "../types";

/**
 * Manual Fisher-Yates (Knuth) Shuffle Algorithm
 * 
 * Algorithm complexity: O(n) time, O(1) auxiliary space.
 * Iterates backwards from array length - 1 down to 1,
 * picking a uniform random integer index j in [0, i] and swapping elements at i and j.
 * 
 * Does NOT use Math.random() sorting hacks or built-in shortcuts.
 */
export function fisherYatesShuffle<T>(array: T[]): { shuffled: T[]; swaps: Array<{ i: number; j: number }> } {
  const result = [...array];
  const swaps: Array<{ i: number; j: number }> = [];

  for (let i = result.length - 1; i > 0; i--) {
    // Generate uniform integer j such that 0 <= j <= i
    const j = Math.floor(Math.random() * (i + 1));
    
    // Swap element at index i with element at index j
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;

    swaps.push({ i, j });
  }

  return { shuffled: result, swaps };
}

/**
 * Applies Fisher-Yates shuffle to both questions ordering and option ordering
 * while preserving logical correctness of the answer string.
 */
export function shuffleQuizQuestions(questions: Question[]): {
  shuffledQuestions: Question[];
  logs: ShuffleLog[];
} {
  const logs: ShuffleLog[] = [];

  // 1. Shuffle option positions for each question
  const withShuffledOptions = questions.map((q, idx) => {
    const originalOptions = [...q.options];
    const { shuffled: shuffledOptions } = fisherYatesShuffle(originalOptions);

    logs.push({
      questionIndex: idx + 1,
      question: q.question,
      originalOptions,
      shuffledOptions,
      correctAnswer: q.answer,
    });

    return {
      ...q,
      options: shuffledOptions,
      // q.answer remains the exact answer text string
    };
  });

  // 2. Shuffle the question sequence itself using Fisher-Yates
  const { shuffled: finalQuestions } = fisherYatesShuffle(withShuffledOptions);

  return {
    shuffledQuestions: finalQuestions,
    logs,
  };
}
