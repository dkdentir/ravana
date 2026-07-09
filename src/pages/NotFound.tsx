import { Link } from 'react-router-dom';
import { Home, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      {/* Large 404 */}
      <div className="relative mb-8 select-none">
        <p className="text-[120px] md:text-[180px] font-bold leading-none text-muted/40 pointer-events-none">
          ۴۰۴
        </p>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
            <Home className="w-8 h-8 text-muted-foreground" />
          </div>
        </div>
      </div>

      <h1 className="text-2xl font-bold mb-3">صفحه پیدا نشد</h1>
      <p className="text-muted-foreground mb-8 max-w-sm text-pretty">
        صفحه‌ای که دنبالش می‌گردید وجود ندارد یا حذف شده است. آدرس را بررسی کنید یا به صفحه اصلی بازگردید.
      </p>

      <div className="flex gap-3 flex-wrap justify-center">
        <Button asChild>
          <Link to="/" className="gap-2">
            <Home className="w-4 h-4" />
            صفحه اصلی
          </Link>
        </Button>
        <Button variant="outline" onClick={() => window.history.back()} className="gap-2">
          <ArrowRight className="w-4 h-4" />
          بازگشت
        </Button>
      </div>
    </div>
  );
}
