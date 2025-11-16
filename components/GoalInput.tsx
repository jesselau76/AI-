
import React, { useState } from 'react';

interface GoalInputProps {
  onGenerate: (goal: string) => void;
  isLoading: boolean;
}

const GoalInput: React.FC<GoalInputProps> = ({ onGenerate, isLoading }) => {
  const [goal, setGoal] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(goal);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto bg-gray-800/50 p-6 rounded-xl shadow-lg border border-gray-700">
      <label htmlFor="goal-input" className="block text-lg font-medium text-gray-300 mb-3">
        您的核心目标
      </label>
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          id="goal-input"
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="例如：通过量化交易每年稳定获利 20%"
          className="flex-grow w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-400 focus:border-teal-400 transition"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="w-full sm:w-auto px-8 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          disabled={isLoading}
        >
          {isLoading ? '生成中...' : '一键生成'}
        </button>
      </div>
    </form>
  );
};

export default GoalInput;
