
import React from 'react';
import Card from './common/Card';
import Button from './common/Button';

interface QuizScreenProps {
  question: string;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string) => void;
  isLoading: boolean;
  error: string | null;
}

const answerOptions = ["Yes", "Often", "Sometimes", "Rarely", "Probably", "No"];

const QuizScreen: React.FC<QuizScreenProps> = ({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  isLoading,
  error,
}) => {
  const progressPercentage = (questionNumber / totalQuestions) * 100;

  return (
    <Card>
      <div className="w-full">
        <div className="flex justify-between items-baseline mb-2">
           <span className="text-sm font-medium text-indigo-300">Question {questionNumber}</span>
           <span className="text-sm text-slate-400">{questionNumber}/{totalQuestions}</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2.5">
          <div
            className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>
      
      <div className="text-center mt-8 min-h-[100px] flex items-center justify-center">
        {isLoading && !question ? (
          <div className="animate-pulse text-slate-400">Generating question...</div>
        ) : (
          <h2 className="text-xl md:text-2xl font-semibold text-white">{question}</h2>
        )}
      </div>

      {error && <p className="text-sm text-rose-500 text-center mt-4">{error}</p>}
      
      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3">
        {answerOptions.map((option) => (
          <Button 
            key={option} 
            onClick={() => onAnswer(option)} 
            disabled={isLoading}
            variant="secondary"
          >
            {option}
          </Button>
        ))}
      </div>
      
      {isLoading && question && (
        <div className="absolute inset-0 bg-slate-800 bg-opacity-70 flex items-center justify-center rounded-lg">
            <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        </div>
      )}

    </Card>
  );
};

export default QuizScreen;
