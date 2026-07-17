import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Briefcase, FileText, MessageSquare, Star,
  CreditCard, User, Settings, Users, BarChart3, Flag, ShieldCheck,
  PlusCircle, Search, Bell,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { UserAvatar } from '../ui/avatar';
import { Badge } from '../ui/badge';

const freelancerLinks = [
  { to: '/dashboard/freelancer', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard/freelancer/gigs', icon: Briefcase, label: 'My Gigs' },
  { to: '/dashboard/freelancer/gigs/new', icon: PlusCircle, label: 'Create Gig' },
  { to: '/dashboard/freelancer/proposals', icon: FileText, label: 'Proposals' },
  { to: '/dashboard/freelancer/projects', icon: Briefcase, label: 'Projects' },
  { to: '/chat', icon: MessageSquare, label: 'Messages' },
  { to: '/dashboard/freelancer/earnings', icon: CreditCard, label: 'Earnings' },
  { to: '/jobs', icon: Search, label: 'Find Jobs' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const clientLinks = [
  { to: '/dashboard/client', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/dashboard/client/jobs', icon: Briefcase, label: 'My Jobs' },
  { to: '/dashboard/client/jobs/new', icon: PlusCircle, label: 'Post a Job' },
  { to: '/dashboard/client/projects', icon: FileText, label: 'Projects' },
  { to: '/dashboard/client/transactions', icon: CreditCard, label: 'Payments' },
  { to: '/freelancers', icon: Search, label: 'Find Freelancers' },
  { to: '/gigs', icon: Star, label: 'Browse Gigs' },
  { to: '/chat', icon: MessageSquare, label: 'Messages' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/admin/reports', icon: Flag, label: 'Reports' },
  { to: '/admin/transactions', icon: CreditCard, label: 'Transactions' },
  { to: '/admin/verifications', icon: ShieldCheck, label: 'Verifications' },
];

export default function Sidebar({ collapsed = false }) {
  const { user } = useAuthStore();
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'freelancer' ? freelancerLinks : clientLinks;

  return (
    <aside className={`flex flex-col border-r bg-background h-full ${collapsed ? 'w-16' : 'w-64'} transition-all duration-300`}>
      {/* User info */}
      {!collapsed && (
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <UserAvatar user={user} size="md" />
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <Badge variant="outline" className="text-xs capitalize">{user?.role}</Badge>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to.split('/').length <= 3}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-0.5 ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
