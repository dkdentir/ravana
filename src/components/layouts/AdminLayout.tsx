import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Calendar, Settings, Users,
  ShoppingBag, ChevronDown, ChevronLeft, Menu, X,
  Tag, Image, Code, Truck, BarChart2, LogOut, Home, Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: 'داشبورد', icon: <LayoutDashboard className="w-4 h-4" />, href: '/admin' },
  {
    label: 'محصولات', icon: <Package className="w-4 h-4" />,
    children: [
      { label: 'همه محصولات', href: '/admin/products' },
      { label: 'افزودن محصول', href: '/admin/products/new' },
      { label: 'دسته‌بندی‌ها', href: '/admin/categories' },
    ]
  },
  { label: 'سفارشات', icon: <ShoppingBag className="w-4 h-4" />, href: '/admin/orders' },
  { label: 'نوبت‌ها', icon: <Calendar className="w-4 h-4" />, href: '/admin/appointments' },
  { label: 'کاربران', icon: <Users className="w-4 h-4" />, href: '/admin/users' },
  { label: 'لاگ ایمیل‌ها', icon: <Mail className="w-4 h-4" />, href: '/admin/email-logs' },
  {
    label: 'صفحه اصلی', icon: <Image className="w-4 h-4" />,
    children: [
      { label: 'بنرها', href: '/admin/banners' },
      { label: 'بخش‌های صفحه', href: '/admin/sections' },
      { label: 'نمادهای اعتماد', href: '/admin/badges' },
    ]
  },
  {
    label: 'تنظیمات', icon: <Settings className="w-4 h-4" />,
    children: [
      { label: 'تنظیمات عمومی', href: '/admin/settings' },
      { label: 'روش‌های ارسال', href: '/admin/shipping' },
      { label: 'مشاوران', href: '/admin/consultants' },
      { label: 'موضوعات نوبت', href: '/admin/topics' },
      { label: 'تم و ظاهر', href: '/admin/theme' },
      { label: 'کد سفارشی', href: '/admin/custom-code' },
    ]
  },
];

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const [expanded, setExpanded] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleExpand = (label: string) => {
    setExpanded(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );
  };

  const isActive = (href?: string) => href && location.pathname === href;
  const isParentActive = (item: NavItem) =>
    item.children?.some(c => location.pathname.startsWith(c.href));

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2 text-sidebar-foreground">
          <Home className="w-4 h-4" />
          <span className="font-bold text-sm">روانا — مدیریت</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {navItems.map(item => (
          <div key={item.label} className="mb-0.5">
            {item.href ? (
              <Link
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors',
                  isActive(item.href)
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <div>
                <button
                  onClick={() => toggleExpand(item.label)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 text-sm rounded-md transition-colors',
                    isParentActive(item)
                      ? 'text-sidebar-foreground font-medium bg-sidebar-accent'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <span className="flex items-center gap-3">{item.icon}{item.label}</span>
                  {expanded.includes(item.label)
                    ? <ChevronDown className="w-4 h-4" />
                    : <ChevronLeft className="w-4 h-4" />
                  }
                </button>
                {expanded.includes(item.label) && item.children && (
                  <div className="pr-7 mt-0.5 space-y-0.5 animate-fade-in">
                    {item.children.map(child => (
                      <Link
                        key={child.href}
                        to={child.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          'block px-3 py-2 text-sm rounded-md transition-colors',
                          location.pathname === child.href
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-1 mb-2">
          <div className="w-7 h-7 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-xs font-bold shrink-0">
            {profile?.full_name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">{profile?.full_name || 'مدیر'}</p>
            <p className="text-xs text-muted-foreground">ادمین</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-right text-xs text-destructive hover:bg-sidebar-accent justify-start gap-2"
          onClick={() => { signOut(); navigate('/'); }}
        >
          <LogOut className="w-3.5 h-3.5" />
          خروج از حساب
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-sidebar border-l border-sidebar-border fixed inset-y-0 right-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed inset-y-0 right-0 w-60 bg-sidebar border-l border-sidebar-border z-50 lg:hidden">
            <SidebarContent />
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 lg:mr-60">
        {/* Admin top bar */}
        <div className="sticky top-0 z-20 bg-background border-b border-border h-14 flex items-center px-4 gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BarChart2 className="w-4 h-4" />
            <span>پنل مدیریت</span>
          </div>
          <div className="mr-auto flex items-center gap-2">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">مشاهده سایت</Link>
          </div>
        </div>

        <main className="p-4 md:p-6 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
