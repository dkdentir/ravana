import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import MainLayout from '@/components/layouts/MainLayout';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { getShippingMethods, createOrder } from '@/services/api';
import type { ShippingMethod } from '@/types/types';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

// Fire-and-forget: trigger order confirmation email via Edge Function
async function triggerOrderEmail(orderId: string) {
  try {
    await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-order-email`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ orderId }),
      },
    );
  } catch {
    // Email failure must not block the checkout flow
  }
}

interface CheckoutForm {
  full_name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postal_code: string;
}

const CheckoutPage: React.FC = () => {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [selectedShipping, setSelectedShipping] = useState('');
  const [loading, setLoading] = useState(false);
  const hasPhysical = items.some(i => i.products?.product_type === 'physical');

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>({
    defaultValues: {
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
    }
  });

  useEffect(() => {
    if (hasPhysical) getShippingMethods().then(s => { setShippingMethods(s); if (s[0]) setSelectedShipping(s[0].id); });
  }, [hasPhysical]);

  useEffect(() => {
    if (!user) navigate('/login');
    if (items.length === 0) navigate('/cart');
  }, [user, items]);

  const selectedMethod = shippingMethods.find(s => s.id === selectedShipping);
  const shippingCost = selectedMethod?.price ?? 0;
  const grandTotal = total + shippingCost;

  const onSubmit = async (data: CheckoutForm) => {
    if (!user) return;
    setLoading(true);
    const orderPayload = {
      user_id: user.id,
      status: 'pending' as const,
      total_amount: grandTotal,
      shipping_amount: shippingCost,
      shipping_method_id: selectedShipping || null,
      shipping_address: hasPhysical ? {
        full_name: data.full_name,
        phone: data.phone,
        province: data.province,
        city: data.city,
        address: data.address,
        postal_code: data.postal_code,
      } : null,
    };
    const itemRows = items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      unit_price: i.products?.price ?? 0,
    }));
    const { data: order, error } = await createOrder(orderPayload, itemRows);
    setLoading(false);
    if (error || !order) {
      toast.error('خطا در ثبت سفارش');
      return;
    }
    await clearCart();
    toast.success('سفارش ثبت شد! به درگاه پرداخت هدایت می‌شوید...');
    // Trigger order confirmation email (non-blocking)
    triggerOrderEmail(order.id);
    // Redirect to ZarinPal (placeholder)
    setTimeout(() => navigate(`/payment/mock?order=${order.id}&amount=${grandTotal}`), 1000);
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">تکمیل خرید</h1>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Left side form */}
            <div className="md:col-span-2 space-y-6">
              {/* Shipping address */}
              {hasPhysical && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h2 className="font-semibold mb-4">آدرس تحویل</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>نام و نام خانوادگی</Label>
                      <Input {...register('full_name', { required: 'الزامی است' })} />
                      {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>شماره موبایل</Label>
                      <Input {...register('phone', { required: 'الزامی است' })} className="ltr" />
                      {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>استان</Label>
                      <Input {...register('province', { required: 'الزامی است' })} />
                    </div>
                    <div className="space-y-2">
                      <Label>شهر</Label>
                      <Input {...register('city', { required: 'الزامی است' })} />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label>آدرس کامل</Label>
                      <Input {...register('address', { required: 'الزامی است' })} />
                    </div>
                    <div className="space-y-2">
                      <Label>کد پستی</Label>
                      <Input {...register('postal_code', { required: 'الزامی است' })} className="ltr" />
                    </div>
                  </div>
                </div>
              )}

              {/* Shipping method */}
              {hasPhysical && shippingMethods.length > 0 && (
                <div className="bg-card border border-border rounded-lg p-5">
                  <h2 className="font-semibold mb-4">روش ارسال</h2>
                  <RadioGroup value={selectedShipping} onValueChange={setSelectedShipping}>
                    <div className="space-y-3">
                      {shippingMethods.map(sm => (
                        <div key={sm.id} className={`flex items-center justify-between p-3 border rounded-md cursor-pointer transition-colors ${selectedShipping === sm.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'}`}>
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={sm.id} id={sm.id} />
                            <div>
                              <Label htmlFor={sm.id} className="cursor-pointer font-medium text-sm">{sm.name}</Label>
                              {sm.description && <p className="text-xs text-muted-foreground">{sm.description}</p>}
                              {sm.estimated_days && <p className="text-xs text-muted-foreground">{sm.estimated_days} روز کاری</p>}
                            </div>
                          </div>
                          <p className="text-sm font-semibold">{sm.price === 0 ? 'رایگان' : formatPrice(sm.price)}</p>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              )}
            </div>

            {/* Summary */}
            <div>
              <div className="bg-card border border-border rounded-lg p-5 sticky top-20">
                <h2 className="font-semibold mb-4">خلاصه سفارش</h2>
                <div className="space-y-2 text-sm mb-4">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span className="text-muted-foreground flex-1 min-w-0 truncate">{item.products?.title}</span>
                      <span className="shrink-0">{formatPrice((item.products?.price ?? 0) * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">جمع محصولات</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  {hasPhysical && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">هزینه ارسال</span>
                      <span>{shippingCost === 0 ? 'رایگان' : formatPrice(shippingCost)}</span>
                    </div>
                  )}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-bold mb-4">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'در حال پردازش...' : 'پرداخت با زرین‌پال'}
                </Button>
                <p className="text-xs text-muted-foreground text-center mt-2">درگاه امن زرین‌پال</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </MainLayout>
  );
};

export default CheckoutPage;
