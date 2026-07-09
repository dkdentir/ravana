import type { ReactNode } from 'react';

// صفحات اصلی
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StorePage from './pages/StorePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AppointmentPage from './pages/AppointmentPage';
import DashboardPage from './pages/DashboardPage';
import SearchPage from './pages/SearchPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PaymentMockPage from './pages/PaymentMockPage';
import NotFound from './pages/NotFound';

// پنل ادمین
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminBannersPage from './pages/admin/AdminBannersPage';
import AdminSectionsPage from './pages/admin/AdminSectionsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminShippingPage from './pages/admin/AdminShippingPage';
import AdminConsultantsPage from './pages/admin/AdminConsultantsPage';
import AdminTopicsPage from './pages/admin/AdminTopicsPage';
import AdminThemePage from './pages/admin/AdminThemePage';
import AdminCustomCodePage from './pages/admin/AdminCustomCodePage';
import AdminBadgesPage from './pages/admin/AdminBadgesPage';
import AdminEmailLogsPage from './pages/admin/AdminEmailLogsPage';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  /** مسیرهای عمومی بدون نیاز به احراز هویت */
  public?: boolean;
}

export const routes: RouteConfig[] = [
  // ─── عمومی ────────────────────────────────────────────────────────────────
  { name: 'خانه', path: '/', element: <HomePage />, public: true },
  { name: 'ورود', path: '/login', element: <LoginPage />, public: true },
  { name: 'ثبت‌نام', path: '/register', element: <RegisterPage />, public: true },
  { name: 'فروشگاه', path: '/store', element: <StorePage />, public: true },
  { name: 'محصول', path: '/store/:slug', element: <ProductDetailPage />, public: true },
  { name: 'جستجو', path: '/search', element: <SearchPage />, public: true },
  { name: 'درباره ما', path: '/about', element: <AboutPage />, public: true },
  { name: 'تماس با ما', path: '/contact', element: <ContactPage />, public: true },
  { name: 'نوبت‌گیری', path: '/appointment', element: <AppointmentPage />, public: true },
  { name: 'پرداخت', path: '/payment', element: <PaymentMockPage />, public: true },
  { name: '404', path: '/404', element: <NotFound />, public: true },

  // ─── نیاز به ورود ─────────────────────────────────────────────────────────
  { name: 'سبد خرید', path: '/cart', element: <CartPage /> },
  { name: 'پرداخت نهایی', path: '/checkout', element: <CheckoutPage /> },
  { name: 'پنل کاربری', path: '/dashboard', element: <DashboardPage /> },

  // ─── پنل ادمین ────────────────────────────────────────────────────────────
  { name: 'داشبورد ادمین', path: '/admin', element: <AdminDashboardPage /> },
  { name: 'محصولات ادمین', path: '/admin/products', element: <AdminProductsPage /> },
  { name: 'افزودن محصول', path: '/admin/products/new', element: <AdminProductFormPage /> },
  { name: 'ویرایش محصول', path: '/admin/products/:id/edit', element: <AdminProductFormPage /> },
  { name: 'دسته‌بندی‌ها', path: '/admin/categories', element: <AdminCategoriesPage /> },
  { name: 'سفارشات ادمین', path: '/admin/orders', element: <AdminOrdersPage /> },
  { name: 'نوبت‌ها ادمین', path: '/admin/appointments', element: <AdminAppointmentsPage /> },
  { name: 'کاربران', path: '/admin/users', element: <AdminUsersPage /> },
  { name: 'بنرها', path: '/admin/banners', element: <AdminBannersPage /> },
  { name: 'بخش‌های صفحه', path: '/admin/sections', element: <AdminSectionsPage /> },
  { name: 'تنظیمات', path: '/admin/settings', element: <AdminSettingsPage /> },
  { name: 'روش‌های ارسال', path: '/admin/shipping', element: <AdminShippingPage /> },
  { name: 'مشاوران', path: '/admin/consultants', element: <AdminConsultantsPage /> },
  { name: 'موضوعات نوبت', path: '/admin/topics', element: <AdminTopicsPage /> },
  { name: 'تم سایت', path: '/admin/theme', element: <AdminThemePage /> },
  { name: 'نمادهای اعتماد', path: '/admin/badges', element: <AdminBadgesPage /> },
  { name: 'لاگ ایمیل‌ها', path: '/admin/email-logs', element: <AdminEmailLogsPage /> },
  { name: 'کد سفارشی', path: '/admin/custom-code', element: <AdminCustomCodePage /> },
];
