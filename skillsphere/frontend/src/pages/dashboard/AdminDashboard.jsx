import { useState, useEffect } from 'react';
import { Users, DollarSign, Briefcase, Flag, TrendingUp, Shield } from 'lucide-react';
import { adminAPI } from '../../api/index';
import DashboardLayout from '../../components/common/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { CardSkeleton } from '../../components/ui/skeleton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, timeAgo } from '../../utils/helpers';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  const { stats, userGrowth = [] } = data || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />) : (
            <>
              <StatsCard title="Total Users" value={stats?.totalUsers?.toLocaleString() || 0} icon={Users} color="violet" index={0} />
              <StatsCard title="Freelancers" value={stats?.totalFreelancers?.toLocaleString() || 0} icon={Shield} color="blue" index={1} />
              <StatsCard title="Active Projects" value={stats?.activeProjects?.toLocaleString() || 0} icon={Briefcase} color="green" index={2} />
              <StatsCard title="Total Revenue" value={formatCurrency(stats?.totalRevenue || 0)} icon={DollarSign} color="orange" index={3} />
              <StatsCard title="Clients" value={stats?.totalClients?.toLocaleString() || 0} icon={Users} color="pink" index={4} />
              <StatsCard title="Open Jobs" value={stats?.openJobs?.toLocaleString() || 0} icon={Briefcase} color="violet" index={5} />
              <StatsCard title="Monthly Revenue" value={formatCurrency(stats?.monthlyRevenue || 0)} icon={TrendingUp} color="green" index={6} />
              <StatsCard title="Pending Reports" value={stats?.pendingReports || 0} icon={Flag} color="orange" index={7} />
            </>
          )}
        </div>

        {/* User Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle>User Growth (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {userGrowth.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} dot={{ fill: '#7c3aed' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
