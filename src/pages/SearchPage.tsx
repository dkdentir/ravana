import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import MainLayout from '@/components/layouts/MainLayout';
import ProductCard from '@/components/common/ProductCard';
import { getProducts } from '@/services/api';
import type { Product } from '@/types/types';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const [input, setInput] = useState(query);
  const [results, setResults] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInput(query);
    if (!query) return;
    setLoading(true);
    getProducts({ search: query, limit: 24 }).then(({ data, count }) => {
      setResults(data);
      setTotal(count);
      setLoading(false);
    });
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) setSearchParams({ q: input.trim() });
  };

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">جستجو</h1>

        <form onSubmit={handleSearch} className="flex gap-2 mb-8 max-w-xl">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="جستجوی محصول، مقاله، فیلم..."
            className="flex-1"
          />
          <Button type="submit" className="gap-2">
            <SearchIcon className="w-4 h-4" />
            جستجو
          </Button>
        </form>

        {query && (
          <p className="text-sm text-muted-foreground mb-6">
            {total > 0
              ? `${total} نتیجه برای «${query}» یافت شد`
              : `نتیجه‌ای برای «${query}» یافت نشد`}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64" />)}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {results.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : query ? (
          <div className="text-center py-16 text-muted-foreground">
            <SearchIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>محصولی با این عبارت یافت نشد</p>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/store')}>
              مشاهده همه محصولات
            </Button>
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <SearchIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>عبارتی برای جستجو وارد کنید</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default SearchPage;
