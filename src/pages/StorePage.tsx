import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import MainLayout from '@/components/layouts/MainLayout';
import ProductCard from '@/components/common/ProductCard';
import { getProducts, getCategories } from '@/services/api';
import type { Product, Category } from '@/types/types';

const LIMIT = 12;

const StorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  const typeParam = searchParams.get('type') || '';
  const catParam = searchParams.get('category') || '';
  const featuredParam = searchParams.get('featured') === 'true';
  const specialParam = searchParams.get('special') === 'true';
  const sortParam = searchParams.get('sort') || 'newest';

  const loadProducts = useCallback(async (reset = true) => {
    setLoading(true);
    const offset = reset ? 0 : page * LIMIT;
    const catId = catParam
      ? categories.find(c => c.slug === catParam)?.id
      : undefined;
    const { data, count } = await getProducts({
      type: typeParam || undefined,
      category_id: catId,
      featured: featuredParam || undefined,
      special_offer: specialParam || undefined,
      limit: LIMIT,
      offset,
    });
    if (reset) setProducts(data);
    else setProducts(prev => [...prev, ...data]);
    setTotal(count);
    setLoading(false);
  }, [typeParam, catParam, featuredParam, specialParam, page, categories]);

  useEffect(() => { getCategories().then(setCategories); }, []);
  useEffect(() => { if (categories.length >= 0) loadProducts(true); }, [typeParam, catParam, featuredParam, specialParam, categories]);

  const setFilter = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('sort');
    setSearchParams(p);
    setPage(0);
  };

  const clearFilters = () => {
    setSearchParams({});
    setPage(0);
  };

  const hasFilters = typeParam || catParam || featuredParam || specialParam;

  const selectedCat = categories.find(c => c.slug === catParam);

  const FilterPanel = () => (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold mb-3">نوع محصول</p>
        <div className="space-y-2">
          {[
            { value: '', label: 'همه' },
            { value: 'article', label: 'مقالات' },
            { value: 'video', label: 'فیلم آموزشی' },
            { value: 'physical', label: 'کالای فیزیکی' },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setFilter('type', opt.value)}
              className={`block w-full text-right px-3 py-2 text-sm rounded-md transition-colors ${
                typeParam === opt.value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <p className="text-sm font-semibold mb-3">دسته‌بندی</p>
        <div className="space-y-1">
          <button
            onClick={() => setFilter('category', '')}
            className={`block w-full text-right px-3 py-2 text-sm rounded-md transition-colors ${
              !catParam ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
            }`}
          >
            همه دسته‌ها
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter('category', cat.slug)}
              className={`flex items-center gap-2 w-full text-right px-3 py-2 text-sm rounded-md transition-colors ${
                catParam === cat.slug ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              {cat.icon && <span>{cat.icon}</span>}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <Button variant="outline" size="sm" className="w-full" onClick={clearFilters}>
          پاک کردن فیلترها
        </Button>
      )}
    </div>
  );

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">فروشگاه</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {total > 0 ? `${total} محصول یافت شد` : 'جستجوی محصولات'}
              {selectedCat && ` · ${selectedCat.name}`}
              {typeParam === 'article' && ' · مقالات'}
              {typeParam === 'video' && ' · فیلم‌های آموزشی'}
              {typeParam === 'physical' && ' · کالای فیزیکی'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Mobile filter */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="lg:hidden gap-2">
                  <Filter className="w-4 h-4" />
                  فیلتر
                  {hasFilters && <Badge className="w-5 h-5 p-0 flex items-center justify-center text-[10px]">!</Badge>}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 bg-background">
                <SheetHeader className="mb-4">
                  <SheetTitle>فیلترها</SheetTitle>
                </SheetHeader>
                <FilterPanel />
              </SheetContent>
            </Sheet>

            <Select value={sortParam} onValueChange={v => setFilter('sort', v)}>
              <SelectTrigger className="w-36 h-9">
                <SelectValue placeholder="مرتب‌سازی" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">جدیدترین</SelectItem>
                <SelectItem value="price_asc">ارزان‌ترین</SelectItem>
                <SelectItem value="price_desc">گران‌ترین</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active filters */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-4">
            {typeParam && (
              <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setFilter('type', '')}>
                {typeParam === 'article' ? 'مقاله' : typeParam === 'video' ? 'فیلم آموزشی' : 'کالای فیزیکی'}
                <span className="text-muted-foreground">×</span>
              </Badge>
            )}
            {selectedCat && (
              <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setFilter('category', '')}>
                {selectedCat.icon} {selectedCat.name}
                <span className="text-muted-foreground">×</span>
              </Badge>
            )}
            {featuredParam && (
              <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setFilter('featured', '')}>
                ویژه <span className="text-muted-foreground">×</span>
              </Badge>
            )}
          </div>
        )}

        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-52 shrink-0">
            <div className="sticky top-20">
              <FilterPanel />
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 rounded-md" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p className="text-lg mb-2">محصولی یافت نشد</p>
                <p className="text-sm">فیلترهای خود را تغییر دهید</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>
                {products.length < total && (
                  <div className="mt-8 text-center">
                    <Button
                      variant="outline"
                      onClick={() => { setPage(p => p + 1); loadProducts(false); }}
                    >
                      بارگذاری بیشتر ({total - products.length} محصول دیگر)
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default StorePage;
