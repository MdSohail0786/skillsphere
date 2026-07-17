import { Button } from '../ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;
  const range = Array.from({ length: Math.min(5, pages) }, (_, i) => {
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    return start + i;
  });

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <Button variant="outline" size="icon" onClick={() => onPageChange(page - 1)} disabled={page === 1}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      {range[0] > 1 && <><Button variant="outline" size="icon" onClick={() => onPageChange(1)}>1</Button><span className="px-1 text-muted-foreground">...</span></>}
      {range.map(p => (
        <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon" onClick={() => onPageChange(p)}>
          {p}
        </Button>
      ))}
      {range[range.length - 1] < pages && <><span className="px-1 text-muted-foreground">...</span><Button variant="outline" size="icon" onClick={() => onPageChange(pages)}>{pages}</Button></>}
      <Button variant="outline" size="icon" onClick={() => onPageChange(page + 1)} disabled={page === pages}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
