import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, max = 5, size = 'sm', showValue = true, count }) {
  const sizeMap = { xs: 'h-3 w-3', sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' };
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: max }).map((_, i) => (
          <Star
            key={i}
            className={`${sizeMap[size]} ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : i < rating ? 'fill-yellow-200 text-yellow-400' : 'fill-muted text-muted-foreground'}`}
          />
        ))}
      </div>
      {showValue && <span className="text-sm font-medium">{rating.toFixed(1)}</span>}
      {count !== undefined && <span className="text-sm text-muted-foreground">({count})</span>}
    </div>
  );
}
