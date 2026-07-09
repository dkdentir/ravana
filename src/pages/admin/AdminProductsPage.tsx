import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllProductsAdmin, deleteProduct } from '@/services/api';
import type { Product } from '@/types/types';
import { formatPrice, getProductTypeName } from '@/lib/utils';
import { toast } from 'sonner';

const AdminProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [total, setTotal] = useState(0);

  const load = async () => {
    setLoading(true);
    const { data, count } = await getAllProductsAdmin(100, 0);
    setProducts(data);
    setTotal(count);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    const { error } = await deleteProduct(id);
    if (error) toast.error('خطا در حذف محصول');
    else { toast.success('محصول حذف شد'); load(); }
  };

  const filtered = products.filter(p => {
    const matchSearch = !search || p.title.includes(search) || (p.author || '').includes(search);
    const matchType = typeFilter === 'all' || p.product_type === typeFilter;
    return matchSearch && matchType;
  });

  const typeColor: Record<string, string> = {
    physical: 'bg-chart-2/15 text-chart-2',
    article: 'bg-chart-1/15 text-chart-1',
    video: 'bg-chart-4/15 text-chart-4',
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">محصولات</h1>
            <p className="text-sm text-muted-foreground">{total} محصول ثبت شده</p>
          </div>
          <Button onClick={() => navigate('/admin/products/new')} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            محصول جدید
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="جستجوی محصول..."
              className="pr-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="نوع محصول" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه انواع</SelectItem>
              <SelectItem value="physical">کالای فیزیکی</SelectItem>
              <SelectItem value="article">مقاله</SelectItem>
              <SelectItem value="video">فیلم آموزشی</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-lg overflow-x-auto min-w-0">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-right">
                <th className="px-4 py-3 font-medium whitespace-nowrap">محصول</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">نوع</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">قیمت</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">وضعیت</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(p => (
                <tr key={p.id} className="border-b border-border hover:bg-muted/40 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} className="w-10 h-10 rounded-md object-cover shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-muted shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[200px]">{p.title}</p>
                        {p.author && <p className="text-xs text-muted-foreground">{p.author}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${typeColor[p.product_type]}`}>
                      {getProductTypeName(p.product_type)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{p.price === 0 ? 'رایگان' : formatPrice(p.price)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${p.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                      {p.is_active ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => navigate(`/admin/products/${p.id}/edit`)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                          <AlertDialogHeader>
                            <AlertDialogTitle>حذف محصول</AlertDialogTitle>
                            <AlertDialogDescription>
                              آیا از حذف «{p.title}» اطمینان دارید؟ این عمل قابل بازگشت نیست.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-row-reverse gap-2">
                            <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive hover:bg-destructive/90">
                              حذف
                            </AlertDialogAction>
                            <AlertDialogCancel>لغو</AlertDialogCancel>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-sm">محصولی یافت نشد</div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProductsPage;
