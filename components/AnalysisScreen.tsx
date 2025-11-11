
import React from 'react';
import Card from './common/Card';
import HeartIcon from './icons/HeartIcon';

const AnalysisScreen: React.FC = () => {
  return (
    <Card>
      <div className="text-center flex flex-col items-center justify-center space-y-4 py-8">
        <HeartIcon className="h-16 w-16 text-rose-500 animate-pulse" />
        <h2 className="text-2xl font-bold text-white">Analyzing Your Results...</h2>
        <p className="text-slate-400 max-w-sm">
          Our AI is carefully evaluating your responses to generate a personalized relationship health report.
        </p>
      </div>
    </Card>
  );
};

export default AnalysisScreen;
