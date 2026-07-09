import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Star, ArrowLeft, Calendar, BookOpen, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import MainLayout from '@/components/layouts/MainLayout';
import ProductCard from '@/components/common/ProductCard';
import { getBanners, getFeaturedProducts, getSpecialOffers, getCategories, getConsultants } from '@/services/api';
import type { Banner, Product, Category, Consultant } from '@/types/types';
import { formatPrice } from '@/lib/utils';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [special, setSpecial] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBanner, setActiveBanner] = useState(0);

  useEffect(() => {
    Promise.all([
      getBanners(),
      getFeaturedProducts(8),
      getSpecialOffers(4),
      getCategories(),
      getConsultants(),
    ]).then(([b, f, s, c, cons]) => {
      setBanners(b);
      setFeatured(f);
      setSpecial(s);
      setCategories(c);
      setConsultants(cons);
      setLoading(false);
    });
  }, []);

  // Auto-rotate banner
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setActiveBanner(a => (a + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  return (
    <MainLayout>
      {/* ── Hero Banner ─────────────────────────────────── */}
      {loading ? (
        <Skeleton className="w-full h-[420px] md:h-[540px]" />
      ) : banners.length > 0 ? (
        <section className="relative w-full h-[420px] md:h-[540px] overflow-hidden bg-muted">
          {banners.map((banner, idx) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${idx === activeBanner ? 'opacity-100' : 'opacity-0'}`}
            >
              <img
                src={banner.image_url}
                alt={banner.title || ''}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 banner-overlay" />
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
                  {banner.title && (
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 max-w-2xl leading-tight opacity-0 intersect:opacity-100 transition duration-700 text-balance">
                      {banner.title}
                    </h1>
                  )}
                  {banner.subtitle && (
                    <p className="text-base md:text-xl text-white/85 mb-8 max-w-xl opacity-0 intersect:opacity-100 transition duration-700 delay-100 text-pretty">
                      {banner.subtitle}
                    </p>
                  )}
                  {banner.button_text && (
                    <Button
                      size="lg"
                      onClick={() => navigate(banner.link_url || '/store')}
                      className="bg-white text-foreground hover:bg-white/90 font-semibold gap-2"
                    >
                      {banner.button_text}
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {/* Dots */}
          {banners.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {banners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveBanner(idx)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === activeBanner ? 'bg-white w-6' : 'bg-white/50'}`}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Fallback hero */
        <section className="w-full bg-gradient-primary py-24 md:py-32 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 text-balance">
              به دنیای سلامت روان خوش آمدید
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto text-pretty">
              مشاوره حرفه‌ای، مقالات تخصصی و فیلم‌های آموزشی روانشناسی در یک پلتفرم
            </p>
            <div className="flex flex-col md:flex-row gap-3 justify-center">
              <Button size="lg" variant="secondary" onClick={() => navigate('/store')}>
                مشاهده فروشگاه
              </Button>
              <Button size="lg" className="bg-white/10 text-white border border-white/30 hover:bg-white/20" onClick={() => navigate('/appointment')}>
                رزرو نوبت مشاوره
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── Quick Access Sections ────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: <Calendar className="w-8 h-8" />, title: 'رزرو نوبت', desc: 'مشاوره با روانشناسان متخصص', href: '/appointment', bg: 'bg-chart-2/10' },
            { icon: <BookOpen className="w-8 h-8" />, title: 'مقالات روانشناسی', desc: 'مطالب علمی و کاربردی', href: '/store?type=article', bg: 'bg-chart-1/10' },
            { icon: <Video className="w-8 h-8" />, title: 'فیلم‌های آموزشی', desc: 'دوره‌های ویدیویی تخصصی', href: '/store?type=video', bg: 'bg-chart-4/10' },
          ].map(item => (
            <Link key={item.href} to={item.href}
              className={`${item.bg} rounded-lg p-6 flex items-center gap-4 hover:shadow-hover transition-all duration-300 group border border-border`}>
              <div className="text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
                {item.icon}
              </div>
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
              <ChevronLeft className="w-5 h-5 mr-auto text-muted-foreground group-hover:text-foreground transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-10 border-t border-border">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">دسته‌بندی‌ها</h2>
              <Link to="/store" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                همه <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/store?category=${cat.slug}`}
                  className="flex-shrink-0 flex flex-col items-center gap-2 px-5 py-4 bg-card border border-border rounded-lg hover:border-primary hover:shadow-card transition-all duration-200 min-w-[90px]"
                >
                  {cat.icon && <span className="text-2xl">{cat.icon}</span>}
                  <span className="text-xs font-medium text-center whitespace-nowrap">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ────────────────────────────── */}
      {(loading || featured.length > 0) && (
        <section className="py-12 border-t border-border">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">محصولات ویژه</h2>
                <p className="text-sm text-muted-foreground mt-1">بهترین‌های این هفته</p>
              </div>
              <Link to="/store?featured=true" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                مشاهده همه <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 rounded-md" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {featured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Special Offers ───────────────────────────────── */}
      {special.length > 0 && (
        <section className="py-12 bg-muted/30 border-t border-border">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <Badge className="mb-2 bg-destructive text-destructive-foreground">پیشنهاد ویژه</Badge>
                <h2 className="text-xl font-bold">تخفیف‌های محدود</h2>
              </div>
              <Link to="/store?special=true" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                همه تخفیف‌ها <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {special.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Consultants ──────────────────────────────────── */}
      {consultants.length > 0 && (
        <section className="py-12 border-t border-border">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">مشاوران ما</h2>
              <p className="text-muted-foreground">متخصصان برتر روانشناسی آماده خدمت‌رسانی به شما هستند</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {consultants.map(c => (
                <div key={c.id} className="bg-card border border-border rounded-lg p-6 flex gap-4 hover:shadow-hover transition-all duration-300">
                  <div className="shrink-0">
                    {c.avatar_url ? (
                      <img src={c.avatar_url} alt={c.name} className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-2xl font-bold">
                        {c.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{c.name}</h3>
                    {c.title && <p className="text-sm text-muted-foreground">{c.title}</p>}
                    {c.specializations && c.specializations.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {c.specializations.slice(0, 3).map(s => (
                          <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button onClick={() => navigate('/appointment')} size="lg" className="gap-2">
                <Calendar className="w-4 h-4" />
                رزرو نوبت مشاوره
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── Why Us ───────────────────────────────────────── */}
      <section className="py-16 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-2">چرا روانا؟</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: '🎓', title: 'متخصصان تأییدشده', desc: 'همه مشاوران دارای مدرک معتبر' },
              { icon: '🔒', title: 'محرمانگی کامل', desc: 'اطلاعات شما نزد ما امن است' },
              { icon: '📱', title: 'دسترسی آنلاین', desc: 'از هر جا و هر زمان' },
              { icon: '⭐', title: 'رضایت تضمینی', desc: 'بازگشت وجه در صورت عدم رضایت' },
            ].map(item => (
              <div key={item.title} className="opacity-0 intersect:opacity-100 transition duration-700">
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default HomePage;
