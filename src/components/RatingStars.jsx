import { Star, StarHalf } from 'lucide-react';

export const RatingStars = ({ rating, count }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center space-x-1">
      {[...Array(fullStars)].map((_, i) =>
      <Star key={`full-${i}`} className="w-4 h-4 fill-yellow-400 text-yellow-500" />
      )}
      {hasHalfStar && <StarHalf className="w-4 h-4 fill-yellow-400 text-yellow-500" />}
      {[...Array(emptyStars)].map((_, i) =>
      <Star key={`empty-${i}`} className="w-4 h-4 text-gray-300 dark:text-gray-600" />
      )}
      {count !== undefined && <span className="text-sm text-gray-500 ml-2">({count})</span>}
    </div>);

};