export interface QuestionOption {
  key: string;       // "A", "B", "C", "D"
  text: string;      // The option text
}

export interface Question {
  id: string;        // "q1", "q2"
  text: string;      // The question text
  options: QuestionOption[];
  correctAnswer: string; // "A", "B", "C", "D"
  explanation: string;  // Detailed explanation based on the Kodular blocks image
}

export interface QuizAttempt {
  id?: string;
  name: string;
  score: number;
  timeTaken: number; // in seconds
  answers: Record<string, string>;
  createdAt: any; // Firestore Timestamp
}
