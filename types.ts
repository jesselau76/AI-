
export type SubGoal = string;

export interface Category {
  name: string;
  sub_goals: SubGoal[];
}

export interface ChartData {
  core_goal: string;
  categories: Category[];
}
