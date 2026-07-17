import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Briefcase } from 'lucide-react';
import { jobAPI } from '../api/index';
import JobCard from '../components/jobs/JobCard';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CardSkeleton } from '../components/ui/skeleton';
import { CATEGORIES } from '../utils/helpers';

const DURATIONS = [
  { value: 'less-than-1-month', label: '< 1 Month' },
  { value: '1-3-months', label: '1-3 Months' },
  { value: '3-6-months', label: '3-6 Months' },
  { value: 'more-than-6-months', label: '6+ Months' },
];
const EXPERIENCE_LEVELS = ['entry', 'intermediate', 'expert'];

export default function JobsPage() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    budgetType: '', minBudget: '', maxBudget: '',
    duration: '', experience: '', location: '', page: 1,
  });

  useEffect(() => { fetchJobs(); }, [filters]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v !== 0));
      const { data } = await jobAPI.getAll({ ...clean, limit: 10 });
      setJobs(data.data || []);
      setPagination(data.pagination || {});
    } catch {} finally { setLoading(false); }
  };

  const updateFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));
  const clearFilters = () => setFilters({ q: '', category: '', budgetType: '', minBudget: '', maxBudget: '', duration: '', experience: '', location: '', page: 1 });
  const activeFilterCount = Object.entries(filters).filter(([k, v]) => k !== 'page' && v !== '').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find <span className="gradient-text">Jobs</span></h1>
        <p className="text-muted-foreground">Discover opportunities that match your skills</p>
      </div>

      <div className="flex gap-3 mb-6">
        <SearchBar placeholder="Search jobs, skills..." defaultValue={filters.q} onSearch={q => updateFilter('q', q)} className="flex-1" />
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="relative">
          <SlidersHorizontal className="h-4 w-4 mr-2" />Filters
          {activeFilterCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>}
        </Button>
        {activeFilterCount > 0 && <Button variant="ghost" onClick={clearFilters} size="icon"><X className="h-4 w-4" /></Button>}
      </div>

      <div className="flex gap-6">
        {showFilters && (
          <aside className="w-60 shrink-0">
            <Card>
              <CardContent className="p-4 space-y-5">
                <div>
                  <p className="font-semibold text-sm mb-2">Budget Type</p>
                  <div className="flex gap-2">
                    {['fixed', 'hourly'].map(t => (
                      <button key={t} onClick={() => updateFilter('budgetType', filters.budgetType === t ? '' : t)}
                        className={`flex-1 py-1.5 rounded-lg text-sm border capitalize ${filters.budgetType === t ? 'bg-primary text-white border-primary' : 'hover:bg-accent'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Budget Range (₹)</p>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={filters.minBudget} onChange={e => updateFilter('minBudget', e.target.value)} className="w-full rounded-lg border bg-background px-2 py-1.5 text-sm" />
                    <input type="number" placeholder="Max" value={filters.maxBudget} onChange={e => updateFilter('maxBudget', e.target.value)} className="w-full rounded-lg border bg-background px-2 py-1.5 text-sm" />
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Duration</p>
                  <div className="space-y-1">
                    {DURATIONS.map(({ value, label }) => (
                      <label key={value} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="duration" checked={filters.duration === value} onChange={() => updateFilter('duration', filters.duration === value ? '' : value)} />
                        <span className="text-sm">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Experience Level</p>
                  <div className="space-y-1">
                    {EXPERIENCE_LEVELS.map(e => (
                      <label key={e} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="experience" checked={filters.experience === e} onChange={() => updateFilter('experience', filters.experience === e ? '' : e)} />
                        <span className="text-sm capitalize">{e}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-sm mb-2">Work Type</p>
                  <div className="space-y-1">
                    {['remote', 'local', 'hybrid'].map(l => (
                      <label key={l} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="location" checked={filters.location === l} onChange={() => updateFilter('location', filters.location === l ? '' : l)} />
                        <span className="text-sm capitalize">{l}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        )}

        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : `${pagination.total || 0} jobs found`}</p>
            <select value={filters.sort || '-createdAt'} onChange={e => updateFilter('sort', e.target.value)} className="rounded-lg border bg-background px-3 py-1.5 text-sm">
              <option value="-createdAt">Newest First</option>
              <option value="-views">Most Viewed</option>
              <option value="-proposalCount">Most Proposals</option>
              <option value="budget.min">Budget: Low to High</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          ) : jobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No jobs found" description="Try adjusting your filters or search query" />
          ) : (
            <div className="space-y-4">
              {jobs.map((j, i) => <JobCard key={j._id} job={j} index={i} />)}
            </div>
          )}

          <Pagination page={filters.page} pages={pagination.pages} onPageChange={p => updateFilter('page', p)} />
        </div>
      </div>
    </div>
  );
}
