import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, MessageSquare, Search, Menu, X, Moon, Sun,
  User, Settings, LogOut, LayoutDashboard, ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useTheme } from '../../hooks/useTheme';
import { UserAvatar } from '../ui/avatar';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const { isDark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Find Freelancers', href: '/freelancers' },
    { label: 'Browse Gigs', href: '/gigs' },
    { label: 'Find Jobs', href: '/jobs' },
  ];

  const getDashboardPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'freelancer') return '/dashboard/freelancer';
    return '/dashboard/client';
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">SS</span>
            </div>
            <span className="gradient-text hidden sm:block">SkillSphere</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith(link.href)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <Button variant="ghost" size="icon" onClick={() => navigate('/search')}>
              <Search className="h-5 w-5" />
            </Button>

            {/* Dark mode */}
            <Button variant="ghost" size="icon" onClick={toggle}>
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative" onClick={() => navigate('/notifications')}>
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>

                {/* Messages */}
                <Button variant="ghost" size="icon" onClick={() => navigate('/chat')}>
                  <MessageSquare className="h-5 w-5" />
                </Button>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1 rounded-lg hover:bg-accent transition-colors"
                  >
                    <UserAvatar user={user} size="sm" />
                    <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute right-0 mt-2 w-56 rounded-xl border bg-background shadow-xl z-20 overflow-hidden"
                        >
                          <div className="px-4 py-3 border-b">
                            <p className="font-medium text-sm">{user?.name}</p>
                            <p className="text-xs text-muted-foreground">{user?.email}</p>
                            <Badge variant="outline" className="mt-1 text-xs capitalize">{user?.role}</Badge>
                          </div>
                          <div className="p-1">
                            <ProfileMenuItem icon={LayoutDashboard} label="Dashboard" onClick={() => { navigate(getDashboardPath()); setProfileOpen(false); }} />
                            <ProfileMenuItem icon={User} label="Profile" onClick={() => { navigate('/profile'); setProfileOpen(false); }} />
                            <ProfileMenuItem icon={Settings} label="Settings" onClick={() => { navigate('/settings'); setProfileOpen(false); }} />
                            <div className="border-t my-1" />
                            <ProfileMenuItem icon={LogOut} label="Logout" onClick={handleLogout} className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950" />
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" onClick={() => navigate('/login')}>Login</Button>
                <Button variant="gradient" onClick={() => navigate('/signup')}>Get Started</Button>
              </div>
            )}

            {/* Mobile menu */}
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t md:hidden bg-background"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(link => (
                <Link key={link.href} to={link.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-accent" onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => { navigate('/login'); setMenuOpen(false); }}>Login</Button>
                  <Button variant="gradient" className="flex-1" onClick={() => { navigate('/signup'); setMenuOpen(false); }}>Sign Up</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

const ProfileMenuItem = ({ icon: Icon, label, onClick, className }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-accent transition-colors text-left ${className || ''}`}
  >
    <Icon className="h-4 w-4" />
    {label}
  </button>
);
