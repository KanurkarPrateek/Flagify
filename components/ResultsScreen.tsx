
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { AnalysisResult } from '../types';
import Card from './common/Card';
import Button from './common/Button';
import HeartIcon from './icons/HeartIcon';

interface ResultsScreenProps {
  result: AnalysisResult | null;
  onRestart: () => void;
  error: string | null;
}

const COLORS = {
  red: '#f43f5e',   // rose-500
  yellow: '#f59e0b', // amber-500
  green: '#22c55e',  // green-500
};

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-2 bg-slate-700 border border-slate-600 rounded-md shadow-lg">
          <p className="label text-white">{`${payload[0].name}: ${payload[0].value}%`}</p>
        </div>
      );
    }
    return null;
};


const ResultsScreen: React.FC<ResultsScreenProps> = ({ result, onRestart, error }) => {
    if (error && !result) {
        return (
            <Card>
                <div className="text-center p-4">
                    <h2 className="text-2xl font-bold text-rose-500">Analysis Failed</h2>
                    <p className="mt-2 text-slate-400">{error}</p>
                    <div className="mt-6">
                        <Button onClick={onRestart}>Try Again</Button>
                    </div>
                </div>
            </Card>
        )
    }

    if (!result) {
        return (
            <Card>
                <div className="text-center p-4">
                    <div className="animate-pulse">
                         <h2 className="text-2xl font-bold text-white">Loading Results...</h2>
                         <p className="mt-2 text-slate-400">Just a moment more.</p>
                    </div>
                </div>
            </Card>
        )
    }

  const data = [
    { name: 'Green Flags', value: result.greenFlagPercentage },
    { name: 'Yellow Flags', value: result.yellowFlagPercentage },
    { name: 'Red Flags', value: result.redFlagPercentage },
  ];

  const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex justify-center gap-4 mt-4">
        {payload.map((entry: any, index: any) => (
          <li key={`item-${index}`} className="flex items-center text-sm text-slate-300">
            <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
            {entry.value}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="w-full">
        <Card>
            <h2 className="text-2xl font-bold text-center text-white">Your Relationship Health Report</h2>
            <div className="w-full h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        nameKey="name"
                    >
                        <Cell key="cell-0" fill={COLORS.green} />
                        <Cell key="cell-1" fill={COLORS.yellow} />
                        <Cell key="cell-2" fill={COLORS.red} />
                    </Pie>
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                    <Legend content={renderLegend} />
                </PieChart>
            </ResponsiveContainer>
            </div>
        </Card>

        <Card>
             <h3 className="text-lg font-semibold text-indigo-300 flex items-center gap-2">
                <HeartIcon className="h-5 w-5"/>
                Summary Insight
             </h3>
             <p className="mt-2 text-slate-300">{result.summaryInsight}</p>
        </Card>
        
        <Card>
             <h3 className="text-lg font-semibold text-indigo-300 flex items-center gap-2">
                <HeartIcon className="h-5 w-5"/>
                Improvement Advice
            </h3>
             <p className="mt-2 text-slate-300">{result.improvementAdvice}</p>
        </Card>

        <div className="text-center mt-6">
            <Button onClick={onRestart}>Start a New Analysis</Button>
        </div>
    </div>
  );
};

export default ResultsScreen;
