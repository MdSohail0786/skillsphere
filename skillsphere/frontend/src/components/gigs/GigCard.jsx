import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Star, Heart, Clock } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { UserAvatar } from '../ui/avatar';
import { formatCurrency } from '../../utils/helpers';

export default function GigCard({ gig, index = 0 }) {
  const navigate = useNavigate();
  const { title, freelancer, packages, averageRating, totalReviews, media, category } = gig;
  const price = packages?.basic?.price;
  const image = media?.images?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card
        className="card-hover cursor-pointer overflow-hidden group"
        onClick={() => navigate(`/gigs/${gig._id}`)}
      >
        {/* Cover Image */}
        <div className="relative h-44 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-950 dark:to-purple-950 overflow-hidden">
          {image ? (
            <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl">🎨</div>
          )}
          <Badge className="absolute top-2 left-2 text-xs" variant="secondary">{category}</Badge>
          <button className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Heart className="h-4 w-4" />
          </button>
        </div>

        <CardContent className="p-4">
          {/* Seller */}
          <div className="flex items-center gap-2 mb-3">
            <UserAvatar user={freelancer} size="sm" />
            <span className="text-sm font-medium">{freelancer?.name}</span>
          </div>

          {/* Title */}
          <h3 className="font-medium text-sm line-clamp-2 mb-3 group-hover:text-primary transition-colors">{title}</h3>

          {/* Rating */}
          {averageRating > 0 && (
            <div className="flex items-center gap-1 mb-3">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{averageRating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({totalReviews})</span>
            </div>
          )}

          {/* Price and Delivery */}
          <div className="flex items-center justify-between pt-3 border-t">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {packages?.basic?.deliveryTime} days
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Starting at</p>
              <p className="font-bold">{price ? formatCurrency(price) : 'TBD'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
