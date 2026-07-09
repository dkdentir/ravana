import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface RegisterForm {
  full_name: string;
  phone: string;
  email: string;
  password: string;
  confirm_password: string;
}

const RegisterPage: React.FC = () => {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    const { error } = await signUp(data.email, data.password, data.full_name, data.phone);
    setLoading(false);
    if (error) {
      toast.error(error.message || 'خطا در ثبت‌نام');
    } else {
      toast.success('ثبت‌نام موفق! لطفاً وارد شوید.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold">روانا</Link>
          <p className="text-sm text-muted-foreground mt-1">ایجاد حساب کاربری</p>
        </div>

        <Card className="shadow-card max-w-[calc(100%-0rem)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">ثبت‌نام</CardTitle>
            <CardDescription>اطلاعات خود را برای ایجاد حساب وارد کنید</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">نام و نام خانوادگی</Label>
                <Input
                  id="full_name"
                  placeholder="علی محمدی"
                  {...register('full_name', { required: 'نام الزامی است' })}
                />
                {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">شماره موبایل</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="09123456789"
                  className="ltr"
                  {...register('phone', { required: 'شماره موبایل الزامی است' })}
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">ایمیل</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  className="ltr"
                  {...register('email', { required: 'ایمیل الزامی است' })}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">رمز عبور</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="حداقل ۶ کاراکتر"
                    className="ltr pl-10"
                    {...register('password', { required: 'رمز عبور الزامی است', minLength: { value: 6, message: 'حداقل ۶ کاراکتر' } })}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm_password">تکرار رمز عبور</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  placeholder="••••••••"
                  className="ltr"
                  {...register('confirm_password', {
                    required: 'تکرار رمز عبور الزامی است',
                    validate: val => val === watch('password') || 'رمز عبور مطابقت ندارد'
                  })}
                />
                {errors.confirm_password && <p className="text-xs text-destructive">{errors.confirm_password.message}</p>}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              حساب دارید؟{' '}
              <Link to="/login" className="text-foreground font-medium hover:underline">ورود</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
