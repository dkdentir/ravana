import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layouts/MainLayout';
import { supabase } from '@/db/supabase';

const PaymentMockPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order');
  const amount = searchParams.get('amount');
  const [status, setStatus] = useState<'idle' | 'success' | 'fail'>('idle');
  const [loading, setLoading] = useState(false);

  const handlePay = async (success: boolean) => {
    setLoading(true);
    if (success && orderId) {
      await supabase
        .from('orders')
        .update({ status: 'paid', paid_at: new Date().toISOString(), payment_ref: 'MOCK-' + Date.now() })
        .eq('id', orderId);
    }
    setStatus(success ? 'success' : 'fail');
    setLoading(false);
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        {status === 'idle' ? (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <span className="text-2xl">💳</span>
            </div>
            <h2 className="text-xl font-bold mb-2">درگاه پرداخت زرین‌پال</h2>
            <p className="text-muted-foreground text-sm mb-2">مبلغ: {amount ? parseInt(amount).toLocaleString('fa-IR') : 0} تومان</p>
            <p className="text-xs text-muted-foreground mb-8">این صفحه شبیه‌ساز درگاه پرداخت است. در نسخه واقعی، کلید زرین‌پال را از تنظیمات وارد کنید.</p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => handlePay(true)} disabled={loading} className="gap-2">
                <CheckCircle className="w-4 h-4" />
                پرداخت موفق (تست)
              </Button>
              <Button variant="outline" onClick={() => handlePay(false)} disabled={loading} className="gap-2 text-destructive">
                <XCircle className="w-4 h-4" />
                پرداخت ناموفق (تست)
              </Button>
            </div>
          </>
        ) : status === 'success' ? (
          <>
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-success" />
            <h2 className="text-xl font-bold mb-2">پرداخت موفق!</h2>
            <p className="text-muted-foreground mb-6">سفارش شما با موفقیت ثبت و پرداخت شد</p>
            <Button onClick={() => navigate('/dashboard')}>مشاهده سفارش</Button>
          </>
        ) : (
          <>
            <XCircle className="w-16 h-16 mx-auto mb-4 text-destructive" />
            <h2 className="text-xl font-bold mb-2">پرداخت ناموفق</h2>
            <p className="text-muted-foreground mb-6">متأسفانه پرداخت انجام نشد. لطفاً دوباره تلاش کنید.</p>
            <Button onClick={() => navigate('/checkout')}>بازگشت به سبد خرید</Button>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default PaymentMockPage;
