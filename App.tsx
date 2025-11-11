
import React, { useState, useCallback } from 'react';
import { GameState, UserSetup, QuestionAnswer, AnalysisResult } from './types';
import { getNextQuestion, getFinalAnalysis } from './services/geminiService';
import SetupScreen from './components/SetupScreen';
import QuizScreen from './components/QuizScreen';
import AnalysisScreen from './components/AnalysisScreen';
import ResultsScreen from './components/ResultsScreen';
import LogoIcon from './components/icons/LogoIcon';

const TOTAL_QUESTIONS = 20;

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.Setup);
  const [userSetup, setUserSetup] = useState<UserSetup | null>(null);
  const [questionsAndAnswers, setQuestionsAndAnswers] = useState<QuestionAnswer[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartQuiz = useCallback(async (setupData: UserSetup) => {
    setUserSetup(setupData);
    setQuestionsAndAnswers([]);
    setCurrentQuestion('');
    setAnalysisResult(null);
    setError(null);
    setGameState(GameState.Quiz);
    setIsLoading(true);

    try {
      const firstQuestion = await getNextQuestion(setupData, []);
      setCurrentQuestion(firstQuestion);
    } catch (e) {
      console.error(e);
      setError('Failed to generate the first question. Please try again.');
      setGameState(GameState.Setup);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAnswer = useCallback(async (answer: string) => {
    if (!userSetup) return;

    const newHistory: QuestionAnswer[] = [...questionsAndAnswers, { question: currentQuestion, answer }];
    setQuestionsAndAnswers(newHistory);
    setIsLoading(true);
    setError(null);

    if (newHistory.length >= TOTAL_QUESTIONS) {
      setGameState(GameState.Analyzing);
      try {
        const result = await getFinalAnalysis(userSetup, newHistory);
        setAnalysisResult(result);
        setGameState(GameState.Results);
      } catch(e) {
        console.error(e);
        setError('There was an error analyzing your results. Please try starting over.');
        setGameState(GameState.Results); // Go to results to show the error
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const nextQuestion = await getNextQuestion(userSetup, newHistory);
        setCurrentQuestion(nextQuestion);
      } catch(e) {
         console.error(e);
         setError('Failed to load the next question. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  }, [userSetup, questionsAndAnswers, currentQuestion]);

  const handleRestart = () => {
    setGameState(GameState.Setup);
    setUserSetup(null);
    setQuestionsAndAnswers([]);
    setCurrentQuestion('');
    setAnalysisResult(null);
    setError(null);
  };

  const renderContent = () => {
    switch (gameState) {
      case GameState.Setup:
        return <SetupScreen onStart={handleStartQuiz} />;
      case GameState.Quiz:
        return (
          <QuizScreen
            question={currentQuestion}
            questionNumber={questionsAndAnswers.length + 1}
            totalQuestions={TOTAL_QUESTIONS}
            onAnswer={handleAnswer}
            isLoading={isLoading}
            error={error}
          />
        );
      case GameState.Analyzing:
        return <AnalysisScreen />;
      case GameState.Results:
        return <ResultsScreen result={analysisResult} onRestart={handleRestart} error={error} />;
      default:
        return <SetupScreen onStart={handleStartQuiz} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-slate-100 font-sans p-4 flex flex-col items-center justify-center">
       <header className="absolute top-0 left-0 w-full p-4 flex justify-center md:justify-start md:p-6">
        <div className="flex items-center gap-3">
          <LogoIcon className="h-8 w-8 text-rose-500" />
          <h1 className="text-2xl font-bold tracking-tight text-white">Flagify</h1>
        </div>
      </header>
      <main className="w-full max-w-2xl mx-auto flex-grow flex items-center justify-center">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
