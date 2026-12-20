import React from 'react';
import { Star } from 'lucide-react';
export const RatingStars: React.FC<{ rating: number; interactive?: boolean; onChange?: (v: number) => void; size?: 'sm' | 'md' }> = ({ rating, interactive = false, onChange, size = 'sm' }) => {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" disabled={!interactive} onClick={() => interactive && onChange?.(s)} className={interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}>
          <Star className={`${dim} ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
        </button>
      ))}
    </div>
  );
};
