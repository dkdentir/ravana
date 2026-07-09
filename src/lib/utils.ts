import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ادغام کلاس‌های Tailwind
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// تبدیل اعداد انگلیسی به فارسی
export const toPersianNum = (num: number | string): string => {
  const persian = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/[0-9]/g, d => persian[parseInt(d)]);
};

// فرمت قیمت به ریال/تومان
export const formatPrice = (price: number): string => {
  return toPersianNum(price.toLocaleString('fa-IR')) + ' تومان';
};

// فرمت تاریخ میلادی به شمسی (ساده)
export const formatDate = (dateStr: string): string => {
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric', month: 'long', day: 'numeric'
    }).format(date);
  } catch {
    return dateStr;
  }
};

// فرمت ساعت
export const formatTime = (timeStr: string): string => {
  return toPersianNum(timeStr.slice(0, 5));
};

// نام نوع محصول
export const getProductTypeName = (type: string): string => {
  const map: Record<string, string> = {
    physical: 'کالای فیزیکی',
    article: 'مقاله',
    video: 'فیلم آموزشی',
  };
  return map[type] ?? type;
};

// نام وضعیت سفارش
export const getOrderStatusName = (status: string): string => {
  const map: Record<string, string> = {
    pending: 'در انتظار پرداخت',
    paid: 'پرداخت شده',
    processing: 'در حال پردازش',
    shipped: 'ارسال شده',
    delivered: 'تحویل داده شده',
    cancelled: 'لغو شده',
    refunded: 'مسترد شده',
  };
  return map[status] ?? status;
};

// نام وضعیت نوبت
export const getAppointmentStatusName = (status: string): string => {
  const map: Record<string, string> = {
    pending: 'در انتظار تأیید',
    confirmed: 'تأیید شده',
    cancelled: 'لغو شده',
    completed: 'انجام شده',
  };
  return map[status] ?? status;
};

// نام روز هفته فارسی
export const getDayName = (dayOfWeek: number): string => {
  const days = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  return days[dayOfWeek] ?? '';
};

// truncate text
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

// relative time (e.g. "۳ دقیقه پیش")
export const formatRelativeTime = (dateStr: string): string => {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins  = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days  = Math.floor(diff / 86400000);
    if (mins  < 1)   return 'همین الان';
    if (mins  < 60)  return toPersianNum(mins)  + ' دقیقه پیش';
    if (hours < 24)  return toPersianNum(hours) + ' ساعت پیش';
    if (days  < 30)  return toPersianNum(days)  + ' روز پیش';
    return formatDate(dateStr);
  } catch {
    return dateStr;
  }
};

// generate slug from Persian
export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, '')
    .replace(/-+/g, '-')
    .trim();
};
