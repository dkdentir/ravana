import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, ChevronDown, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/SettingsContext';
import { getCategories } from '@/services/api';
import type { Category } from '@/types/types';

const Header: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const { count } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [catOpen, setCatOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const catRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { getCategories().then(setCategories); }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 100);
  }, [searchOpen]);

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setDark(!dark);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const siteName = settings.site_name || 'روانا';
  const logoUrl = settings.site_logo_url || '';

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      {/* Main header row */}
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Mobile menu toggle */}
        <Button variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          {logoUrl
            ? <img src={logoUrl} alt={siteName} className="h-8 w-auto object-contain" />
            : <span className="text-xl font-bold tracking-tight">{siteName}</span>
          }
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6 mr-6 flex-1">
          {/* Category dropdown */}
          <div ref={catRef} className="relative">
            <button
              onClick={() => setCatOpen(!catOpen)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              دسته‌بندی‌ها
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            {catOpen && (
              <div className="absolute top-full mt-2 right-0 w-56 bg-card border border-border rounded-md shadow-hover z-50 py-1 animate-fade-in">
                {categories.map(cat => (
                  <Link
                    key={cat.id}
                    to={`/store?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors"
                  >
                    {cat.icon && <span>{cat.icon}</span>}
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/store" className="text-sm text-muted-foreground hover:text-foreground transition-colors">فروشگاه</Link>
          <Link to="/appointment" className="text-sm text-muted-foreground hover:text-foreground transition-colors">رزرو نوبت</Link>
          <Link to="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">درباره ما</Link>
          <Link to="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">تماس</Link>
        </nav>

        <div className="flex items-center gap-2 mr-auto">
          {/* Search */}
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center">
              <Input
                ref={searchRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجو..."
                className="w-48 h-8 text-sm"
                onBlur={() => !searchQuery && setSearchOpen(false)}
              />
            </form>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)}>
              <Search className="w-5 h-5" />
            </Button>
          )}

          {/* Theme toggle */}
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          {/* Cart */}
          <Button variant="ghost" size="icon" className="relative" onClick={() => navigate('/cart')}>
            <ShoppingCart className="w-5 h-5" />
            {count > 0 && (
              <Badge className="absolute -top-1 -left-1 w-4 h-4 p-0 flex items-center justify-center text-[10px]">
                {count}
              </Badge>
            )}
          </Button>

          {/* User */}
          {user ? (
            <div className="relative group">
              <Button variant="ghost" size="icon" onClick={() => {}}>
                <User className="w-5 h-5" />
              </Button>
              <div className="absolute top-full mt-1 left-0 w-48 bg-card border border-border rounded-md shadow-hover z-50 py-1 hidden group-hover:block">
                <div className="px-4 py-2 text-sm text-muted-foreground border-b border-border">
                  {profile?.full_name || user.email}
                </div>
                <Link to="/dashboard" className="block px-4 py-2 text-sm hover:bg-muted">پنل کاربری</Link>
                {profile?.role === 'admin' && (
                  <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-muted">پنل مدیریت</Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="block w-full text-right px-4 py-2 text-sm text-destructive hover:bg-muted"
                >
                  خروج
                </button>
              </div>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => navigate('/login')} className="text-sm">
              ورود
            </Button>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 py-4 animate-fade-in">
          <form onSubmit={handleSearch} className="mb-4">
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در محصولات..."
              className="w-full"
            />
          </form>
          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setCatOpen(!catOpen)}
              className="flex items-center justify-between px-3 py-2.5 text-sm rounded-md hover:bg-muted"
            >
              دسته‌بندی‌ها
              <ChevronDown className={`w-4 h-4 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
            </button>
            {catOpen && (
              <div className="pr-4 mb-2">
                {categories.map(cat => (
                  <Link key={cat.id} to={`/store?category=${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
                    {cat.icon && <span>{cat.icon}</span>}
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
            {[
              { to: '/store', label: 'فروشگاه' },
              { to: '/appointment', label: 'رزرو نوبت' },
              { to: '/about', label: 'درباره ما' },
              { to: '/contact', label: 'تماس' },
            ].map(item => (
              <Link key={item.to} to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm rounded-md hover:bg-muted">
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 text-sm rounded-md hover:bg-muted">پنل کاربری</Link>
                {profile?.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 text-sm rounded-md hover:bg-muted">پنل مدیریت</Link>
                )}
                <button onClick={() => { signOut(); setMobileOpen(false); }} className="text-right px-3 py-2.5 text-sm text-destructive rounded-md hover:bg-muted">خروج</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 text-sm rounded-md hover:bg-muted">ورود / ثبت‌نام</Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
