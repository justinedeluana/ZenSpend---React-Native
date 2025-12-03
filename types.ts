export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Bills = 'Bills',
  Entertainment = 'Entertainment',
  Shopping = 'Shopping',
  Others = 'Others'
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  date: string; // ISO String
  category: Category;
}

export interface ExpenseSummary {
  total: number;
  recent: Expense[];
  byCategory: { name: string; value: number }[];
}

export type FilterType = 'All' | 'Week' | 'Month';
