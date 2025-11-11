
import React, { useState } from 'react';
import { UserSetup } from '../types';
import Card from './common/Card';
import Button from './common/Button';

interface SetupScreenProps {
  onStart: (setupData: UserSetup) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [gender, setGender] = useState<UserSetup['gender'] | ''>('');
  const [relationshipType, setRelationshipType] = useState<UserSetup['relationshipType'] | ''>('');
  const [duration, setDuration] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender || !relationshipType) {
      setError('Please fill out all required fields.');
      return;
    }
    setError('');
    onStart({ gender, relationshipType, duration });
  };

  const renderSelect = <T extends string>(label: string, value: T | '', onChange: (val: T) => void, options: T[], required = true) => (
    <div>
      <label htmlFor={label} className="block text-sm font-medium text-slate-300">
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      <select
        id={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
      >
        <option value="">Select...</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  return (
    <Card>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">Relationship Check-in</h2>
        <p className="mt-2 text-slate-400">
          A few details to personalize your analysis.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {renderSelect('Partner\'s Gender', gender, setGender, ['Male', 'Female', 'Other'])}
        {renderSelect('Relationship Type', relationshipType, setRelationshipType, ['Dating', 'Married', 'Talking stage', 'Situationship'])}
        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-slate-300">
            Duration of Relationship (Optional)
          </label>
          <input
            type="text"
            id="duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g., 6 months, 2 years"
            className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white"
          />
        </div>
        {error && <p className="text-sm text-rose-500 text-center">{error}</p>}
        <Button type="submit" fullWidth>Start Analysis</Button>
      </form>
    </Card>
  );
};

export default SetupScreen;
