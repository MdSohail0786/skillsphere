import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Briefcase, Star, FileText, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { freelancerAPI, gigAPI, proposalAPI, aiAPI } from '../../api/index';
import { useAuthStore } from '../../store/authStore';
import DashboardLayout from '../../components/common/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { CardSkeleton } from '../../components/ui/skeleton';
import JobCard from '../../components/jobs/JobCard';
import { formatCurrency, timeAgo } from '../../utils/helpers';

export default function FreelancerDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      freelancerAPI.getStats(),
      gigAPI.getMyGigs(),
      proposalAPI.getMyProposals(),
      aiAPI.getRecommendedJobs().catch(() => ({ data: { data: [] } })),
    ]).then(([s, g, p, rj]) => {
      setStats(s.data.data);
      setGigs(g.data.data?.slice(0, 3) || []);
      setProposals(p.data.data?.slice(0, 5) || []);
      setRecommendedJobs(rj.data.data?.slice(0, 3) || []);
    }).finally(() => setLoading(false));
  }, []);

  const statusColors = { pending: 'warning', accepted: 'success', rejected: 'destructive', withdrawn: 'secondary' };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-muted-foreground">Here's your freelance overview</p>
          </div>
          <Button variant="gradient" onClick={() => navigate('/dashboard/freelancer/gigs/new')}>
            <Plus className="h-4 w-4 mr-1" /> Create Gig
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />) : (
            <>
              <StatsCard title="Total Earnings" value={formatCurrency(stats?.totalEarnings || 0)} icon={DollarSign} color="green" index={0} />
              <StatsCard title="Active Projects" value={stats?.activeProjects || 0} icon={Briefcase} color="violet" index={1} />
              <StatsCard title="Pending Proposals" value={stats?.pendingProposals || 0} icon={FileText} color="blue" index={2} />
              <StatsCard title="Avg Rating" value={`${stats?.averageRating?.toFixed(1) || '—'} ★`} icon={Star} color="orange" index={3} />
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Gigs</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/freelancer/gigs')}>View All <ArrowRight className="h-4 w-4 ml-1" /></Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {gigs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm mb-3">No gigs yet</p>
                  <Button size="sm" variant="gradient" onClick={() => navigate('/dashboard/freelancer/gigs/new')}>Create First Gig</Button>
                </div>
              ) : gigs.map(gig => (
                <div key={gig._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => navigate(`/gigs/${gig._id}`)}>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{gig.title}</p>
                    <p className="text-xs text-muted-foreground">{gig.orders} orders</p>
                  </div>
                  <Badge variant={gig.status === 'active' ? 'success' : 'secondary'} className="text-xs capitalize">{gig.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Proposals</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/freelancer/proposals')}>View All <ArrowRight className="h-4 w-4 ml-1" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              {proposals.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm mb-3">No proposals yet</p>
                  <Button size="sm" variant="outline" onClick={() => navigate('/jobs')}>Browse Jobs</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {proposals.map(p => (
                    <div key={p._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => navigate(`/jobs/${p.job?._id}`)}>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{p.job?.title}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(p.bidAmount)} • {timeAgo(p.createdAt)}</p>
                      </div>
                      <Badge variant={statusColors[p.status]} className="text-xs capitalize">{p.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {recommendedJobs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Recommended Jobs</h2>
              <Button variant="outline" size="sm" onClick={() => navigate('/jobs')}>View All</Button>
            </div>
            <div className="space-y-3">
              {recommendedJobs.map((item, i) => <JobCard key={item.job._id} job={item.job} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
