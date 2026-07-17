import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, DollarSign, FileText, Plus, ArrowRight, CheckCircle } from 'lucide-react';
import { projectAPI, jobAPI, aiAPI } from '../../api/index';
import { useAuthStore } from '../../store/authStore';
import DashboardLayout from '../../components/common/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { CardSkeleton } from '../../components/ui/skeleton';
import FreelancerCard from '../../components/common/FreelancerCard';
import { formatCurrency, timeAgo } from '../../utils/helpers';

export default function ClientDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [recommendedFreelancers, setRecommendedFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      projectAPI.getStats(),
      jobAPI.getMyJobs(),
      projectAPI.getAll({ status: 'active', limit: 5 }),
    ]).then(([s, j, p]) => {
      setStats(s.data.data);
      setJobs(j.data.data?.slice(0, 4) || []);
      setProjects(p.data.data?.slice(0, 4) || []);
    }).finally(() => setLoading(false));
  }, []);

  const statusColors = { open: 'success', 'in-progress': 'info', completed: 'secondary', closed: 'outline' };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-muted-foreground">Manage your projects and find great talent</p>
          </div>
          <Button variant="gradient" onClick={() => navigate('/dashboard/client/jobs/new')}>
            <Plus className="h-4 w-4 mr-1" /> Post a Job
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />) : (
            <>
              <StatsCard title="Active Projects" value={stats?.activeProjects || 0} icon={Briefcase} color="violet" index={0} />
              <StatsCard title="Completed Projects" value={stats?.completedProjects || 0} icon={CheckCircle} color="green" index={1} />
              <StatsCard title="Total Spend" value={formatCurrency(stats?.totalSpend || 0)} icon={DollarSign} color="blue" index={2} />
              <StatsCard title="Posted Jobs" value={stats?.postedJobs || 0} icon={FileText} color="orange" index={3} />
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Jobs</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/client/jobs')}>View All <ArrowRight className="h-4 w-4 ml-1" /></Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {jobs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm mb-3">No jobs posted yet</p>
                  <Button size="sm" variant="gradient" onClick={() => navigate('/dashboard/client/jobs/new')}>Post Your First Job</Button>
                </div>
              ) : jobs.map(job => (
                <div key={job._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => navigate(`/jobs/${job._id}`)}>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{job.title}</p>
                    <p className="text-xs text-muted-foreground">{job.proposalCount} proposals • {timeAgo(job.createdAt)}</p>
                  </div>
                  <Badge variant={statusColors[job.status] || 'outline'} className="text-xs capitalize">{job.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Projects</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/client/projects')}>View All <ArrowRight className="h-4 w-4 ml-1" /></Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {projects.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground text-sm">No active projects</p>
                </div>
              ) : projects.map(project => (
                <div key={project._id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer" onClick={() => navigate(`/projects/${project._id}`)}>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{project.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-muted rounded-full h-1.5">
                        <div className="bg-primary rounded-full h-1.5 transition-all" style={{ width: `${project.progress}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{project.progress}%</span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold ml-4">{formatCurrency(project.totalAmount)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
