import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Star, Users, Briefcase, Shield, MapPin, Zap, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import FreelancerCard from '../components/common/FreelancerCard';
import GigCard from '../components/gigs/GigCard';
import { freelancerAPI, gigAPI } from '../api/index';
import { CATEGORIES } from '../utils/helpers';

const POPULAR_SKILLS = ['React', 'Node.js', 'Python', 'UI/UX Design', 'Content Writing', 'Digital Marketing', 'WordPress', 'Mobile App'];

const STATS = [
  { icon: Users, value: '50K+', label: 'Freelancers' },
  { icon: Briefcase, value: '100K+', label: 'Jobs Completed' },
  { icon: Star, value: '4.9/5', label: 'Average Rating' },
  { icon: Shield, value: '100%', label: 'Secure Payments' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredFreelancers, setFeaturedFreelancers] = useState([]);
  const [featuredGigs, setFeaturedGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      freelancerAPI.getAll({ limit: 4, sort: '-averageRating' }),
      gigAPI.getAll({ limit: 6, sort: '-orders' }),
    ]).then(([f, g]) => {
      setFeaturedFreelancers(f.data.data || []);
      setFeaturedGigs(g.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-950/30 dark:via-purple-950/30 dark:to-indigo-950/30 py-20 md:py-32">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-violet-400/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-purple-400/20 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm">
              🚀 AI-Powered Hyperlocal Freelancing
            </Badge>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Find the{' '}
              <span className="gradient-text">Perfect Talent</span>
              {' '}Near You
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Connect with verified local freelancers using AI-powered matching. Post jobs, hire talent, and grow your business — all in one platform.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search for skills, services, or freelancers..."
                  className="pl-12 h-14 text-base rounded-xl"
                />
              </div>
              <Button type="submit" size="xl" variant="gradient" className="h-14 px-8">
                Search <ArrowRight className="h-5 w-5" />
              </Button>
            </form>

            {/* Popular searches */}
            <div className="flex flex-wrap justify-center gap-2">
              <span className="text-sm text-muted-foreground">Popular:</span>
              {POPULAR_SKILLS.map(skill => (
                <button
                  key={skill}
                  onClick={() => navigate(`/search?q=${encodeURIComponent(skill)}`)}
                  className="text-sm text-primary hover:underline"
                >
                  {skill}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ icon: Icon, value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <p className="text-3xl font-bold">{value}</p>
                <p className="text-muted-foreground text-sm">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-10">
            Browse by <span className="gradient-text">Category</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {CATEGORIES.slice(0, 10).map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
              >
                <Card
                  className="card-hover cursor-pointer text-center group"
                  onClick={() => navigate(`/gigs?category=${encodeURIComponent(cat)}`)}
                >
                  <CardContent className="p-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary group-hover:text-white transition-all">
                      <Briefcase className="h-5 w-5 text-primary group-hover:text-white" />
                    </div>
                    <p className="text-sm font-medium line-clamp-2">{cat}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-6">
            <Button variant="outline" onClick={() => navigate('/gigs')}>
              View All Categories <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-4">
            Why Choose <span className="gradient-text">SkillSphere</span>?
          </h2>
          <p className="text-muted-foreground text-center mb-12">Everything you need to succeed in the gig economy</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: MapPin, title: 'Hyperlocal Matching', desc: 'Find freelancers in your city, state, or pincode for better collaboration and trust.', color: 'from-violet-500 to-purple-600' },
              { icon: Zap, title: 'AI-Powered Recommendations', desc: 'Our intelligent algorithm matches you with the best talent based on skills, ratings, and location.', color: 'from-blue-500 to-cyan-600' },
              { icon: Shield, title: 'Secure Milestone Payments', desc: 'Funds are held in escrow and released upon milestone completion. Safe for both parties.', color: 'from-green-500 to-emerald-600' },
              { icon: Star, title: 'Verified Reviews', desc: 'All reviews come from verified project completions. No fake ratings allowed.', color: 'from-yellow-500 to-orange-600' },
              { icon: Users, title: 'Real-time Collaboration', desc: 'Built-in chat, file sharing, and project tracking — everything you need in one place.', color: 'from-pink-500 to-rose-600' },
              { icon: TrendingUp, title: 'Career Growth Tools', desc: 'Portfolio builder, skill assessments, and analytics to help freelancers grow their career.', color: 'from-indigo-500 to-blue-600' },
            ].map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="card-hover h-full">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-md`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{title}</h3>
                    <p className="text-muted-foreground text-sm">{desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Freelancers */}
      {featuredFreelancers.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-bold">Top <span className="gradient-text">Freelancers</span></h2>
              <Button variant="outline" onClick={() => navigate('/freelancers')}>
                View All <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredFreelancers.map((p, i) => <FreelancerCard key={p._id} profile={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* Featured Gigs */}
      {featuredGigs.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-bold">Popular <span className="gradient-text">Gigs</span></h2>
              <Button variant="outline" onClick={() => navigate('/gigs')}>
                View All <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
              {featuredGigs.map((g, i) => <GigCard key={g._id} gig={g} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-bold mb-4">
              Ready to Get <span className="gradient-text">Started?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10">
              Join thousands of freelancers and clients already using SkillSphere
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="gradient" onClick={() => navigate('/signup?role=freelancer')}>
                Become a Freelancer
              </Button>
              <Button size="xl" variant="outline" onClick={() => navigate('/signup?role=client')}>
                Hire Talent
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
