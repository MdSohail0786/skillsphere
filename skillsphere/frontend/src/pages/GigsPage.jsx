import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { gigAPI } from '../api/index';
import GigCard from '../components/gigs/GigCard';
import SearchBar from '../components/common/SearchBar';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CardSkeleton } from '../components/ui/skeleton';
import { CATEGORIES } from '../utils/helpers';
import { Briefcase } from 'lucide-react';

export default function GigsPage() {
  const [params] = useSearchParams();
  const [gigs, setGigs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    category: params.get('category') || '',
    minPrice: '', maxPrice: '', deliveryTime: '', rating: '', page: 1,
  });

  useEffect(() => { fetchGigs(); }, [filters]);

  const fetchGigs = async () => {
    setLoading(true);
    try {
      const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v !== 0));
      const { data } = await gigAPI.getAll({ ...clean, limit: 12 });
      setGigs(data.data || []);
      setPagination(data.pagination || {});
    } catch {} finally { setLoading(false); }
  };

  const updateFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));
  const clearFilters = () => setFilters({ q: '', category: '', minPrice: '', maxPrice: '', deliveryTime: '', rating: '', page: 1 });
  const activeFilterCount = Object.entries(filters).filter(([k, v]) => k !== 'page' && v !== '').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse <span className="gradient-text">Gigs</span></h1>
        <p className="text-muted-foreground">Find the perfect service for your needs</p>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
        <button onClick={() => updateFilter('category', '')}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all ${!filters.category ? 'bg-primary text-white border-primary' : 'hover:bg-accent border-border'}`}>
          All
        </button>
        {CATEGORIES.slice(0, 12).map(cat => (
          <button key={cat} onClick={() => updateFilter('category', filters.category === cat ? '' : cat)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all ${filters.category === cat ? 'bg-primary text-white border-primary' : 'hover:bg-accent border-border'}`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="flex gap-3 mb-6">
        <SearchBar placeholder="Search gigs..." defaultValue={filters.q} onSearch={(q) => updateFilter('q', q)} className="flex-1" />
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="relative">
          <SlidersHorizontal className="h-4 w-4 mr-2" />Filters
          {activeFilterCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>}
        </Button>
        {activeFilterCount > 0 && <Button variant="ghost" onClick={clearFilters} size="icon"><X className="h-4 w-4" /></Button>}
      </div>

      <div className="flex gap-6">
        {showFilters && (
          <aside className="w-56 shrink-0">
            <Card>
              <CardContent className="p-4 space-y-4">
                <div>
                  <p className="font-semibold text-sm mb-2">Budget (₹)</p>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} className="w-full rounded-lg border bg-background px-2 py-1.5 text-sm" />
                    <input type="number" placeholder="Max" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} className="w-full rounded-lg border bg-background px-2 py-1.5 text-sm" />
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-sm mb-2">Delivery (days)</p>
                  <div className="flex gap-1 flex-wrap">
                    {[1, 3, 7, 14, 30].map(d => (
                      <button key={d} onClick={() => updateFilter('deliveryTime', filters.deliveryTime == d ? '' : d)}
                        className={`px-3 py-1 rounded-lg text-xs border ${filters.deliveryTime == d ? 'bg-primary text-white' : 'hover:bg-accent'}`}>
                        ≤{d}d
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-sm mb-2">Min Rating</p>
                  <div className="flex gap-1 flex-wrap">
                    {[3, 4, 4.5].map(r => (
                      <button key={r} onClick={() => updateFilter('rating', filters.rating == r ? '' : r)}
                        className={`px-3 py-1 rounded-lg text-xs border ${filters.rating == r ? 'bg-primary text-white' : 'hover:bg-accent'}`}>
                        {r}+★
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        )}

        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : `${pagination.total || 0} gigs found`}</p>
            <select value={filters.sort || '-createdAt'} onChange={e => updateFilter('sort', e.target.value)} className="rounded-lg border bg-background px-3 py-1.5 text-sm">
              <option value="-createdAt">Newest</option>
              <option value="-averageRating">Best Rated</option>
              <option value="-orders">Most Popular</option>
              <option value="packages.basic.price">Price: Low to High</option>
            </select>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : gigs.length === 0 ? (
            <EmptyState icon={Briefcase} title="No gigs found" description="Try different filters or search terms" />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gigs.map((g, i) => <GigCard key={g._id} gig={g} index={i} />)}
            </div>
          )}

          <Pagination page={filters.page} pages={pagination.pages} onPageChange={p => updateFilter('page', p)} />
        </div>
      </div>
    </div>
  );
}
