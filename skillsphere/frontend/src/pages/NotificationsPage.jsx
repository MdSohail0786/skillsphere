import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trash2, BriefcaseIcon, MessageSquare, DollarSign, Star } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import DashboardLayout from '../components/common/DashboardLayout';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { UserAvatar } from '../components/ui/avatar';
import { timeAgo } from '../utils/helpers';

const typeConfig = {
  new_proposal: { icon: BriefcaseIcon, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950' },
  proposal_accepted: { icon: CheckCheck, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950' },
  proposal_rejected: { icon: BriefcaseIcon, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950' },
  new_message: { icon: MessageSquare, color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-950' },
  payment_released: { icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950' },
  new_review: { icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-950' },
  milestone_submitted: { icon: CheckCheck, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950' },
  milestone_approved: { icon: CheckCheck, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950' },
};

export default function NotificationsPage() {
  const { notifications, unreadCount, fetch, markRead, markAllRead, remove } = useNotificationStore();
  const navigate = useNavigate();

  useEffect(() => { fetch(); }, []);

  const handleClick = async (n) => {
    if (!n.isRead) await markRead(n._id);
    if (n.link) navigate(n.link);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            {unreadCount > 0 && <p className="text-muted-foreground text-sm">{unreadCount} unread</p>}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="h-4 w-4 mr-2" />Mark all read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
            <p className="text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n, i) => {
              const config = typeConfig[n.type] || { icon: Bell, color: 'text-muted-foreground', bg: 'bg-muted' };
              const Icon = config.icon;
              return (
                <motion.div
                  key={n._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => handleClick(n)}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                    !n.isRead ? 'bg-primary/3 border-primary/20' : 'hover:bg-accent'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${!n.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {n.title}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary" />}
                        <span className="text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>
                    {n.sender && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <UserAvatar user={n.sender} size="sm" className="h-5 w-5" />
                        <span className="text-xs text-muted-foreground">{n.sender.name}</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); remove(n._id); }}
                    className="shrink-0 opacity-0 hover:opacity-100 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
