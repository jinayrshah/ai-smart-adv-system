import React from 'react';

/** Grey bars in the shape of a card's content, shown while it loads. */
export const Skeleton: React.FC<{ lines?: number; label?: string }> = ({ lines = 3, label = 'Loading' }) => (
  <div role="status" aria-label={label} className="space-y-3">
    <div className="skeleton h-8 w-2/3" />
    {Array.from({ length: lines - 1 }, (_, i) => <div key={i} className={`skeleton h-4 ${i % 2 ? 'w-1/2' : 'w-5/6'}`} />)}
  </div>
);
