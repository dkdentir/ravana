import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, BookOpen, Video, Package, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import MainLayout from '@/components/layouts/MainLayout';
import { getProductBySlug } from '@/services/api';
import { useCart } from '@/contexts/CartContext';
import type { Product } from '@/types/types';
import { formatPrice, getProductTypeName } from '@/lib/utils';
import { toast } from 'sonner';

const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [chaptersOpen, setChaptersOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getProductBySlug(slug).then(({ data }) => {
      setProduct(data);
      setLoading(false);
    });
  }, [slug]);

  if (loading) return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8">
        <Skeleton className="aspect-square rounded-lg" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-12 w-40 mt-6" />
        </div>
      </div>
    </MainLayout>
  );

  if (!product) return (
    <MainLayout>
      <div className="text-center py-20">
        <p className="text-muted-foreground">محصول یافت نشد</p>
        <Button className="mt-4" onClick={() => navigate('/store')}>بازگشت به فروشگاه</Button>
      </div>
    </MainLayout>
  );

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const mainPdf = product.product_attachments?.find(a => a.attachment_type === 'main_pdf');
  const previewPdf = product.product_attachments?.find(a => a.attachment_type === 'preview_pdf');
  const chapters = product.product_chapters ?? [];
  const specs = product.product_specs ?? [];

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-6 flex items-center gap-2">
          <button onClick={() => navigate('/')} className="hover:text-foreground">خانه</button>
          <span>/</span>
          <button onClick={() => navigate('/store')} className="hover:text-foreground">فروشگاه</button>
          <span>/</span>
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Image */}
          <div>
            <div className="aspect-square bg-muted rounded-lg overflow-hidden relative">
              {product.image_url ? (
                <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  {product.product_type === 'article' ? <BookOpen className="w-20 h-20 opacity-30" /> :
                   product.product_type === 'video' ? <Video className="w-20 h-20 opacity-30" /> :
                   <Package className="w-20 h-20 opacity-30" />}
                </div>
              )}
              {discount > 0 && (
                <Badge className="absolute top-3 right-3 bg-destructive text-destructive-foreground">
                  {discount}٪ تخفیف
                </Badge>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col">
            {/* Type */}
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="text-xs gap-1">
                {product.product_type === 'article' ? <BookOpen className="w-3 h-3" /> :
                 product.product_type === 'video' ? <Video className="w-3 h-3" /> :
                 <Package className="w-3 h-3" />}
                {getProductTypeName(product.product_type)}
              </Badge>
              {product.categories && <Badge variant="outline" className="text-xs">{product.categories.name}</Badge>}
            </div>

            <h1 className="text-2xl font-bold leading-snug mb-3 text-balance">{product.title}</h1>

            {product.author && (
              <p className="text-sm text-muted-foreground mb-2">نویسنده: <span className="text-foreground">{product.author}</span></p>
            )}

            {product.description && (
              <p className="text-sm text-muted-foreground leading-relaxed mb-4 text-pretty">{product.description}</p>
            )}

            {/* Meta fields */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {product.page_count && (
                <div className="bg-muted/50 rounded-md p-3 text-center">
                  <p className="text-lg font-bold">{product.page_count}</p>
                  <p className="text-xs text-muted-foreground">صفحه</p>
                </div>
              )}
              {product.duration_minutes && (
                <div className="bg-muted/50 rounded-md p-3 text-center">
                  <p className="text-lg font-bold">{Math.floor(product.duration_minutes / 60)}:{String(product.duration_minutes % 60).padStart(2, '0')}</p>
                  <p className="text-xs text-muted-foreground">ساعت</p>
                </div>
              )}
              {product.publisher && (
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-xs text-muted-foreground">ناشر</p>
                  <p className="text-sm font-medium">{product.publisher}</p>
                </div>
              )}
              {product.publish_year && (
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-xs text-muted-foreground">سال انتشار</p>
                  <p className="text-sm font-medium">{product.publish_year}</p>
                </div>
              )}
            </div>

            {/* Physical specs */}
            {specs.length > 0 && (
              <div className="mb-4 space-y-1">
                {specs.map(spec => (
                  <div key={spec.id} className="flex justify-between text-sm border-b border-border py-1">
                    <span className="text-muted-foreground">{spec.spec_key}</span>
                    <span>{spec.spec_value}</span>
                  </div>
                ))}
              </div>
            )}

            <Separator className="my-4" />

            {/* Price */}
            <div className="flex items-end gap-3 mb-6">
              <div>
                {product.original_price && product.original_price > product.price && (
                  <p className="text-sm text-muted-foreground line-through">{formatPrice(product.original_price)}</p>
                )}
                <p className="text-2xl font-bold">
                  {product.price === 0 ? 'رایگان' : formatPrice(product.price)}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                size="lg"
                className="flex-1 gap-2"
                onClick={() => addItem(product.id)}
              >
                <ShoppingCart className="w-5 h-5" />
                افزودن به سبد خرید
              </Button>
              {previewPdf && (
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2"
                  onClick={() => window.open(previewPdf.file_url, '_blank')}
                >
                  <FileText className="w-4 h-4" />
                  پیش‌نمایش
                </Button>
              )}
            </div>

            {product.product_type !== 'physical' && (
              <p className="text-xs text-muted-foreground mt-3">
                ✅ پس از پرداخت، دسترسی فوری به محتوا
              </p>
            )}
          </div>
        </div>

        {/* Chapters */}
        {chapters.length > 0 && (
          <div className="mt-10 border border-border rounded-lg overflow-hidden">
            <button
              onClick={() => setChaptersOpen(!chaptersOpen)}
              className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
            >
              <h2 className="font-semibold">فهرست فصل‌ها ({chapters.length} فصل)</h2>
              {chaptersOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {chaptersOpen && (
              <div className="border-t border-border divide-y divide-border">
                {chapters
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .map((chapter, idx) => (
                    <div key={chapter.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30">
                      <span className="text-sm text-muted-foreground w-6">{idx + 1}</span>
                      <div>
                        <p className="text-sm font-medium">{chapter.title}</p>
                        {chapter.description && (
                          <p className="text-xs text-muted-foreground">{chapter.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ProductDetailPage;
