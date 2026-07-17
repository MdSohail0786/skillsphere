import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Users } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { UserAvatar } from '../ui/avatar';
import { formatCurrency, timeAgo, truncate } from '../../utils/helpers';

export default function JobCard({ job, index = 0 }) {
  const navigate = useNavigate();
  const { title, description, budget, skills = [], client, location, proposalCount, createdAt, status, duration } = job;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="card-hover cursor-pointer" onClick={() => navigate(`/jobs/${job._id}`)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-lg hover:text-primary transition-colors">{title}</h3>
                <Badge variant={status === 'open' ? 'success' : 'secondary'} className="text-xs capitalize">{status}</Badge>
              </div>
              <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{truncate(description, 150)}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {skills.slice(0, 5).map(skill => (
                  <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                ))}
                {skills.length > 5 && <Badge variant="outline" className="text-xs">+{skills.length - 5}</Badge>}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  {budget?.type === 'fixed'
                    ? `${formatCurrency(budget.min)} - ${formatCurrency(budget.max)}`
                    : `${formatCurrency(budget?.min)}/hr - ${formatCurrency(budget?.max)}/hr`}
                </span>
                {location?.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {location.city}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {proposalCount} proposals
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {timeAgo(createdAt)}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <UserAvatar user={client} size="sm" />
              <Button size="sm" variant="gradient" onClick={e => { e.stopPropagation(); navigate(`/jobs/${job._id}`); }}>
                View Job
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
