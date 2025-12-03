import React from 'react';
import { Expense, Category } from '../types';
import { Trash2, ShoppingBag, Coffee, Car, FileText, Film, CircleDollarSign } from 'lucide-react';

interface ExpenseCardProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

const getCategoryIcon = (category: Category) => {
  switch (category) {
    case Category.Food: return <Coffee size={18} />;
    case Category.Shopping: return <ShoppingBag size={18} />;
    case Category.Transport: return <Car size={18} />;
    case Category.Bills: return <FileText size={18} />;
    case Category.Entertainment: return <Film size={18} />;
    default: return <CircleDollarSign size={18} />;
  }
};

const getCategoryColor = (category: Category) => {
  switch (category) {
    case Category.Food: return 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400';
    case Category.Shopping: return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
    case Category.Transport: return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
    case Category.Bills: return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
    case Category.Entertainment: return 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400';
    default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
  }
};

export const ExpenseCard: React.FC<ExpenseCardProps> = ({ expense, onDelete }) => {
  const date = new Date(expense.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="group relative bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 flex items-center justify-between transition-all hover:shadow-md">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${getCategoryColor(expense.category)}`}>
          {getCategoryIcon(expense.category)}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">{expense.title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{date} • {expense.category}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <span className="font-bold text-gray-900 dark:text-white">
          -${expense.amount.toFixed(2)}
        </span>
        <button 
          onClick={() => onDelete(expense.id)}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label="Delete expense"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};