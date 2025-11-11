
export enum GameState {
  Setup = 'setup',
  Quiz = 'quiz',
  Analyzing = 'analyzing',
  Results = 'results',
}

export type UserSetup = {
  gender: 'Male' | 'Female' | 'Other';
  relationshipType: 'Dating' | 'Married' | 'Talking stage' | 'Situationship';
  duration: string;
};

export type QuestionAnswer = {
  question: string;
  answer: string;
};

export type AnalysisResult = {
  redFlagPercentage: number;
  yellowFlagPercentage: number;
  greenFlagPercentage: number;
  summaryInsight: string;
  improvementAdvice: string;
};
