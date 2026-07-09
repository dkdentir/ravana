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

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  // اضافه کردن isAdmin برای تشخیص نقش کاربر
  const { signIn, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    const { error } = await signIn(data.email, data.password);
    setLoading(false);
    
    if (error) {
      toast.error('ایمیل یا رمز عبور اشتباه است');
    } else {
      toast.success('خوش آمدید!');
      
      // منطق جدید برای هدایت هوشمند:
      // اگر کاربر ادمین بود به پنل ادمین و در غیر این صورت به داشبورد کاربری می‌رود
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold">روانا</Link>
          <p className="text-sm text-muted-foreground mt-1">پلتفرم جامع سلامت روان</p>
        </div >

        <Card className="shadow-card max-w-[calc(100%-0rem)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">ورود به حساب</CardTitle>
            <CardDescription>ایمیل و رمز عبور خود را وارد کنید</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              </div >

              <div className="space-y-2">
                <Label htmlFor="password">رمز عبور</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="ltr pl-10"
                    {...register('password', { required: 'رمز عبور الزامی است' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div >
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div >

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'در حال ورود...' : 'ورود'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              حساب ندارید؟{' '}
              <Link to="/register" className="text-foreground font-medium hover:underline">
                ثبت‌نام کنید
              </Link>
            </div >

            {/* Admin hint */}
            <div className="mt-3 text-center">
              <p className="text-xs text-muted-foreground">
                ادمین: admin@ravana.ir / admin123456
              </p>
            </div >
          </CardContent>
        </Card>
      </div >
    </div>
  );
};

export default LoginPage;
