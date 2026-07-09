import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import MainLayout from '@/components/layouts/MainLayout';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice } from '@/lib/utils';

const CartPage: React.FC = () => {
  const { items, count, total, removeItem, updateQuantity, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h2 className="text-xl font-bold mb-2">برای مشاهده سبد خرید وارد شوید</h2>
          <Button className="mt-4" onClick={() => navigate('/login')}>ورود به حساب</Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">سبد خرید</h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
            <p className="text-lg text-muted-foreground mb-4">سبد خرید شما خالی است</p>
            <Button onClick={() => navigate('/store')} className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              ادامه خرید
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Items */}
            <div className="md:col-span-2 space-y-4">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 bg-card border border-border rounded-lg p-4">
                  {/* Product image */}
                  <div className="w-20 h-20 bg-muted rounded-md overflow-hidden shrink-0">
                    {item.products?.image_url ? (
                      <img src={item.products.image_url} alt={item.products.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl">📦</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm leading-snug mb-1">{item.products?.title}</h3>
                    <p className="text-sm font-semibold">{item.products ? formatPrice(item.products.price) : ''}</p>

                    {/* Quantity */}
                    {item.products?.product_type === 'physical' ? (
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-sm hover:bg-muted"
                        >−</button>
                        <span className="text-sm w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-sm hover:bg-muted"
                        >+</button>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">محصول دیجیتال</p>
                    )}
                  </div>

                  <button
                    onClick={() => removeItem(item.product_id)}
                    className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="bg-card border border-border rounded-lg p-5 h-fit sticky top-20">
              <h2 className="font-semibold mb-4">خلاصه سفارش</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تعداد آیتم</span>
                  <span>{count} محصول</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">جمع محصولات</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-semibold mb-4">
                <span>جمع کل</span>
                <span>{formatPrice(total)}</span>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => navigate('/checkout')}
              >
                ادامه و پرداخت
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full mt-2"
                onClick={() => navigate('/store')}
              >
                ادامه خرید
              </Button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default CartPage;
