import React, { useRef, useState } from 'react';
import { Expense, Category } from '../types';
import { Trash2, ShoppingBag, Utensils, Car, Receipt, Ticket, CircleDollarSign, CheckCircle2, Circle } from 'lucide-react';

interface ExpenseCardProps {
  expense: Expense;
  onDelete: (id: string) => void;
  selectionMode: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onLongPress: (id: string) => void;
}

export const getCategoryIcon = (category: Category, size: number = 18) => {
  switch (category) {
    case Category.Food: return <Utensils size={size} />;
    case Category.Shopping: return <ShoppingBag size={size} />;
    case Category.Transport: return <Car size={size} />;
    case Category.Bills: return <Receipt size={size} />;
    case Category.Entertainment: return <Ticket size={size} />;
    default: return <CircleDollarSign size={size} />;
  }
};

export const getCategoryColor = (category: Category) => {
  switch (category) {
    case Category.Food: return 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400';
    case Category.Shopping: return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
    case Category.Transport: return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
    case Category.Bills: return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
    case Category.Entertainment: return 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400';
    default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
  }
};

export const ExpenseCard: React.FC<ExpenseCardProps> = ({ 
  expense, 
  onDelete, 
  selectionMode, 
  isSelected, 
  onToggleSelect, 
  onLongPress 
}) => {
  const date = new Date(expense.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  // Long press handlers
  const handleTouchStart = () => {
    setIsPressed(true);
    timerRef.current = setTimeout(() => {
      onLongPress(expense.id);
      setIsPressed(false); // Reset press state so we don't trigger click
      // Vibration feedback if supported
      if (navigator.vibrate) navigator.vibrate(50);
    }, 500);
  };

  const handleTouchEnd = () => {
    setIsPressed(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (selectionMode) {
      e.preventDefault();
      onToggleSelect(expense.id);
    }
  };

  return (
    <div 
      onClick={handleClick}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`group relative p-4 rounded-2xl shadow-sm border transition-all duration-200 select-none cursor-pointer
        ${isSelected 
          ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 dark:border-indigo-500' 
          : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700/50 hover:shadow-md'
        }
        ${isPressed ? 'scale-[0.98]' : ''}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl transition-opacity duration-200 ${getCategoryColor(expense.category)}`}>
            {getCategoryIcon(expense.category)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">{expense.title}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{date} • {expense.category}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className={`font-bold transition-colors ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-900 dark:text-white'}`}>
            -${expense.amount.toFixed(2)}
          </span>
          
          {selectionMode ? (
            <div className={`transition-all duration-200 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-300 dark:text-gray-600'}`}>
              {isSelected ? <CheckCircle2 size={22} className="fill-indigo-100 dark:fill-indigo-900/50" /> : <Circle size={22} />}
            </div>
          ) : (
            <button 
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering selection logic if handled there
                onDelete(expense.id);
              }}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 md:opacity-0 opacity-100" // Always visible on touch (by default) or group hover on desktop
              aria-label="Delete expense"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};