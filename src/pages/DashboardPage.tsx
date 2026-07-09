import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, User, BookOpen, LogOut, ShoppingBag, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MainLayout from '@/components/layouts/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getUserOrders, getUserAppointments, updateProfile } from '@/services/api';
import type { Order, Appointment } from '@/types/types';
import { formatDate, formatPrice, getOrderStatusName, getAppointmentStatusName } from '@/lib/utils';
import { toast } from 'sonner';

const DashboardPage: React.FC = () => {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'orders' | 'appointments' | 'profile'>('overview');
  const [editName, setEditName] = useState(profile?.full_name || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getUserOrders(user.id), getUserAppointments(user.id)]).then(([o, a]) => {
      setOrders(o);
      setAppointments(a);
      setLoading(false);
    });
  }, [user]);

  useEffect(() => {
    setEditName(profile?.full_name || '');
    setEditPhone(profile?.phone || '');
  }, [profile]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    await updateProfile(user.id, { full_name: editName, phone: editPhone });
    await refreshProfile();
    setSaving(false);
    toast.success('اطلاعات ذخیره شد');
  };

  const orderStatusColor: Record<string, string> = {
    pending: 'bg-warning/15 text-warning',
    paid: 'bg-success/15 text-success',
    processing: 'bg-info/15 text-info',
    shipped: 'bg-chart-2/15 text-chart-2',
    delivered: 'bg-success/15 text-success',
    cancelled: 'bg-destructive/15 text-destructive',
    refunded: 'bg-muted text-muted-foreground',
  };

  const apptStatusColor: Record<string, string> = {
    pending: 'bg-warning/15 text-warning',
    confirmed: 'bg-success/15 text-success',
    cancelled: 'bg-destructive/15 text-destructive',
    completed: 'bg-muted text-muted-foreground',
  };

  const tabs = [
    { id: 'overview', label: 'خلاصه', icon: <User className="w-4 h-4" /> },
    { id: 'orders', label: 'سفارشات', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'appointments', label: 'نوبت‌ها', icon: <Calendar className="w-4 h-4" /> },
    { id: 'profile', label: 'ویرایش پروفایل', icon: <Edit className="w-4 h-4" /> },
  ] as const;

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">پنل کاربری</h1>
            <p className="text-muted-foreground text-sm mt-1">خوش آمدید، {profile?.full_name || user?.email}</p>
          </div>
          <Button variant="ghost" size="sm" className="text-destructive gap-2" onClick={signOut}>
            <LogOut className="w-4 h-4" />
            خروج
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border mb-6 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-primary text-foreground font-medium'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'سفارشات', value: orders.length, icon: <ShoppingBag className="w-5 h-5" /> },
                { label: 'نوبت‌ها', value: appointments.length, icon: <Calendar className="w-5 h-5" /> },
                { label: 'پرداخت موفق', value: orders.filter(o => o.status === 'paid' || o.status === 'delivered').length, icon: <Package className="w-5 h-5" /> },
                { label: 'محصولات دیجیتال', value: orders.filter(o => o.status !== 'pending').reduce((sum, o) => sum + (o.order_items?.length ?? 0), 0), icon: <BookOpen className="w-5 h-5" /> },
              ].map(stat => (
                <Card key={stat.label} className="shadow-card">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="text-muted-foreground">{stat.icon}</div>
                    <div>
                      <p className="text-xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Recent orders */}
            {orders.slice(0, 3).length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">آخرین سفارشات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {orders.slice(0, 3).map(order => (
                      <div key={order.id} className="flex items-center justify-between gap-4 py-2 border-b border-border last:border-0">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{order.order_number}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${orderStatusColor[order.status]}`}>
                          {getOrderStatusName(order.status)}
                        </span>
                        <p className="text-sm font-semibold shrink-0">{formatPrice(order.total_amount)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {loading ? <Skeleton className="h-40" /> : orders.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>هنوز سفارشی ثبت نکرده‌اید</p>
                <Button className="mt-4" onClick={() => window.location.href = '/store'}>برو به فروشگاه</Button>
              </div>
            ) : orders.map(order => (
              <Card key={order.id} className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div>
                      <p className="font-medium text-sm">{order.order_number}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${orderStatusColor[order.status]}`}>
                      {getOrderStatusName(order.status)}
                    </span>
                  </div>
                  {order.order_items && order.order_items.length > 0 && (
                    <div className="space-y-1 mb-3">
                      {order.order_items.map(item => (
                        <p key={item.id} className="text-sm text-muted-foreground">
                          {item.products?.title} × {item.quantity}
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <p className="text-sm text-muted-foreground">مبلغ کل</p>
                    <p className="font-semibold text-sm">{formatPrice(order.total_amount)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Appointments */}
        {tab === 'appointments' && (
          <div className="space-y-4">
            {loading ? <Skeleton className="h-40" /> : appointments.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>هنوز نوبتی رزرو نکرده‌اید</p>
                <Button className="mt-4" onClick={() => window.location.href = '/appointment'}>رزرو نوبت</Button>
              </div>
            ) : appointments.map(appt => (
              <Card key={appt.id} className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div>
                      <p className="font-medium text-sm">{appt.consultants?.name}</p>
                      <p className="text-xs text-muted-foreground">{appt.consultants?.title}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${apptStatusColor[appt.status]}`}>
                      {getAppointmentStatusName(appt.status)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>📅 {formatDate(appt.appointment_date)}</span>
                    <span>🕐 {appt.start_time.slice(0, 5)} — {appt.end_time.slice(0, 5)}</span>
                    {appt.appointment_topics && <span>📌 {appt.appointment_topics.title}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Profile Edit */}
        {tab === 'profile' && (
          <Card className="max-w-md shadow-card">
            <CardHeader><CardTitle className="text-base">ویرایش اطلاعات</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>نام و نام خانوادگی</Label>
                <Input value={editName} onChange={e => setEditName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>شماره موبایل</Label>
                <Input value={editPhone} onChange={e => setEditPhone(e.target.value)} className="ltr" />
              </div>
              <div className="space-y-2">
                <Label>ایمیل</Label>
                <Input value={user?.email || ''} disabled className="ltr opacity-60" />
              </div>
              <Button onClick={saveProfile} disabled={saving} className="w-full">
                {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

export default DashboardPage;
