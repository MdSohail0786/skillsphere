import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { freelancerAPI } from '../api/index';
import FreelancerCard from '../components/common/FreelancerCard';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { CardSkeleton } from '../components/ui/skeleton';
import { SKILLS, CATEGORIES } from '../utils/helpers';

const AVAILABILITY = ['full-time', 'part-time'];
const LEVELS = ['rising-talent', 'top-rated', 'top-rated-plus', 'expert'];

export default function FreelancersPage() {
  const [params, setParams] = useSearchParams();
  const [freelancers, setFreelancers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    skills: params.get('skills') || '',
    minRate: params.get('minRate') || '',
    maxRate: params.get('maxRate') || '',
    rating: params.get('rating') || '',
    availability: params.get('availability') || '',
    level: params.get('level') || '',
    city: params.get('city') || '',
    country: params.get('country') || '',
    page: Number(params.get('page')) || 1,
  });

  useEffect(() => { fetchFreelancers(); }, [filters]);

  const fetchFreelancers = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v !== 0));
      const { data } = await freelancerAPI.getAll({ ...clean, limit: 12 });
      setFreelancers(data.data || []);
      setPagination(data.pagination || {});
    } catch {} finally { setLoading(false); }
  };

  const updateFilter = (key, value) => {
    setFilters(f => ({ ...f, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ q: '', skills: '', minRate: '', maxRate: '', rating: '', availability: '', level: '', city: '', country: '', page: 1 });
  };

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => k !== 'page' && v !== '').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find <span className="gradient-text">Freelancers</span></h1>
        <p className="text-muted-foreground">Discover talented professionals for your projects</p>
      </div>

      <div className="flex gap-3 mb-6">
        <SearchBar
          placeholder="Search by name or skill..."
          defaultValue={filters.q}
          onSearch={(q) => updateFilter('q', q)}
          className="flex-1"
        />
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="relative">
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>
          )}
        </Button>
        {activeFilterCount > 0 && (
          <Button variant="ghost" onClick={clearFilters} size="icon"><X className="h-4 w-4" /></Button>
        )}
      </div>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        {showFilters && (
          <aside className="w-64 shrink-0 space-y-4">
            <Card>
              <CardContent className="p-4 space-y-5">
                <div>
                  <p className="font-semibold text-sm mb-2">Hourly Rate (₹)</p>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={filters.minRate} onChange={e => updateFilter('minRate', e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
                    <input type="number" placeholder="Max" value={filters.maxRate} onChange={e => updateFilter('maxRate', e.target.value)}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Min Rating</p>
                  <div className="flex gap-1 flex-wrap">
                    {[3, 3.5, 4, 4.5].map(r => (
                      <button key={r} onClick={() => updateFilter('rating', filters.rating == r ? '' : r)}
                        className={`px-3 py-1 rounded-lg text-xs border transition-colors ${filters.rating == r ? 'bg-primary text-white border-primary' : 'hover:bg-accent'}`}>
                        {r}+★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Availability</p>
                  <div className="space-y-1">
                    {AVAILABILITY.map(a => (
                      <label key={a} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="availability" checked={filters.availability === a} onChange={() => updateFilter('availability', filters.availability === a ? '' : a)} />
                        <span className="text-sm capitalize">{a.replace('-', ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Level</p>
                  <div className="space-y-1">
                    {LEVELS.map(l => (
                      <label key={l} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="level" checked={filters.level === l} onChange={() => updateFilter('level', filters.level === l ? '' : l)} />
                        <span className="text-sm capitalize">{l.replace(/-/g, ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">City</p>
                  <input type="text" placeholder="e.g. Mumbai" value={filters.city} onChange={e => updateFilter('city', e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
                </div>
              </CardContent>
            </Card>
          </aside>
        )}

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {loading ? 'Loading...' : `${pagination.total || 0} freelancers found`}
            </p>
            <select value={filters.sort || '-averageRating'} onChange={e => updateFilter('sort', e.target.value)}
              className="rounded-lg border bg-background px-3 py-1.5 text-sm">
              <option value="-averageRating">Top Rated</option>
              <option value="hourlyRate">Price: Low to High</option>
              <option value="-hourlyRate">Price: High to Low</option>
              <option value="-createdAt">Newest</option>
            </select>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : freelancers.length === 0 ? (
            <EmptyState title="No freelancers found" description="Try adjusting your filters or search query" />
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {freelancers.map((p, i) => <FreelancerCard key={p._id} profile={p} index={i} />)}
            </div>
          )}

          <Pagination page={filters.page} pages={pagination.pages} onPageChange={p => updateFilter('page', p)} />
        </div>
      </div>
    </div>
  );
}
