import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { UserAvatar } from '../ui/avatar';
import { formatCurrency } from '../../utils/helpers';

export default function FreelancerCard({ profile, matchScore, index = 0 }) {
  const navigate = useNavigate();
  const { user, skills = [], hourlyRate, averageRating, totalReviews, level, isVerified, availability, title } = profile;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="card-hover cursor-pointer" onClick={() => navigate(`/freelancers/${user?._id}`)}>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="relative">
              <UserAvatar user={user} size="lg" />
              {user?.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="font-semibold flex items-center gap-1">
                    {user?.name}
                    {isVerified && <CheckCircle className="h-4 w-4 text-blue-500" />}
                  </h3>
                  <p className="text-sm text-muted-foreground">{title}</p>
                </div>
                {matchScore !== undefined && (
                  <Badge variant={matchScore >= 70 ? 'success' : matchScore >= 50 ? 'warning' : 'secondary'}>
                    {matchScore}% match
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                {user?.location?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {user.location.city}, {user.location.country}
                  </span>
                )}
                {averageRating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {averageRating.toFixed(1)} ({totalReviews})
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {availability?.replace('-', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {skills.slice(0, 4).map(skill => (
                  <Badge key={skill.name} variant="secondary" className="text-xs">{skill.name}</Badge>
                ))}
                {skills.length > 4 && <Badge variant="outline" className="text-xs">+{skills.length - 4}</Badge>}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div>
              <p className="text-xs text-muted-foreground">Starting at</p>
              <p className="font-bold text-lg">
                {hourlyRate ? `${formatCurrency(hourlyRate)}/hr` : 'Negotiable'}
              </p>
            </div>
            <Button size="sm" variant="gradient" onClick={e => { e.stopPropagation(); navigate(`/freelancers/${user?._id}`); }}>
              View Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
