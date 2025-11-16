
import React from 'react';
import { ChartData, Category } from '../types';

interface SubGridProps {
  category: Category;
  subGoals: string[];
}

const SubGrid: React.FC<SubGridProps> = ({ category, subGoals }) => {
  const cells = [];
  let subGoalIndex = 0;

  for (let i = 0; i < 9; i++) {
    if (i === 4) {
      cells.push(
        <div key="category-name" className="flex items-center justify-center h-full bg-gray-700/80 rounded-md p-1 text-center font-bold text-teal-400 text-xs sm:text-sm leading-tight">
          {category.name}
        </div>
      );
    } else {
      cells.push(
        <div key={`subgoal-${i}`} className="flex items-center justify-center h-full bg-gray-800/60 rounded-md p-1 text-center text-gray-300 text-[11px] sm:text-xs leading-tight">
          {subGoals[subGoalIndex++]}
        </div>
      );
    }
  }

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-1 sm:gap-1.5 w-full h-full aspect-square">
      {cells}
    </div>
  );
};

interface MandalaChartProps {
  data: ChartData;
}

const MandalaChart: React.FC<MandalaChartProps> = ({ data }) => {
  const { core_goal, categories } = data;

  const getCategoryForIndex = (index: number): Category | null => {
    // Mapping categories around the central core goal
    if (index < 4) return categories[index];
    if (index > 4) return categories[index - 1];
    return null;
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-2 sm:p-3 bg-gray-900/50 rounded-2xl shadow-2xl border border-gray-700">
      <div className="grid grid-cols-3 grid-rows-3 gap-1 sm:gap-1.5 aspect-square">
        {Array.from({ length: 9 }).map((_, i) => {
          if (i === 4) {
            return (
              <div key="core-goal" className="flex items-center justify-center h-full p-2 sm:p-4 text-center bg-yellow-400/20 rounded-xl border-2 border-yellow-400 text-yellow-400 font-extrabold text-sm sm:text-base md:text-lg leading-tight">
                {core_goal}
              </div>
            );
          }
          const category = getCategoryForIndex(i);
          return category ? (
            <SubGrid key={i} category={category} subGoals={category.sub_goals} />
          ) : null;
        })}
      </div>
    </div>
  );
};

export default MandalaChart;
