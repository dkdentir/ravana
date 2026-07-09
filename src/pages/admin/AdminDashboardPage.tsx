import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, ShoppingBag, Users, Package, Calendar, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getDashboardStats } from '@/services/api';
import { formatPrice, toPersianNum } from '@/lib/utils';

const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getDashboardStats>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(s => { setStats(s); setLoading(false); });
  }, []);

  const statCards = stats ? [
    { label: 'کل سفارشات', value: toPersianNum(stats.totalOrders), icon: <ShoppingBag className="w-5 h-5" />, sub: `${toPersianNum(stats.pendingOrders)} در انتظار` },
    { label: 'درآمد کل', value: formatPrice(stats.totalRevenue), icon: <DollarSign className="w-5 h-5" />, sub: 'سفارشات پرداخت‌شده' },
    { label: 'کاربران', value: toPersianNum(stats.totalUsers), icon: <Users className="w-5 h-5" />, sub: 'ثبت‌نام‌کردگان' },
    { label: 'محصولات', value: toPersianNum(stats.totalProducts), icon: <Package className="w-5 h-5" />, sub: 'محصولات فعال' },
    { label: 'نوبت‌ها', value: toPersianNum(stats.totalAppointments), icon: <Calendar className="w-5 h-5" />, sub: 'کل نوبت‌ها' },
  ] : [];

  // Monthly revenue chart data
  const chartData = stats?.monthlyRevenue.map(row => ({
    name: row.month.slice(5),
    درآمد: row.revenue,
  })) ?? [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">داشبورد</h1>
          <p className="text-muted-foreground text-sm mt-1">خلاصه عملکرد فروشگاه</p>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {statCards.map(card => (
              <Card key={card.label} className="shadow-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground">{card.icon}</span>
                    <TrendingUp className="w-4 h-4 text-success" />
                  </div>
                  <p className="text-xl font-bold">{card.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{card.label}</p>
                  <p className="text-xs text-muted-foreground">{card.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Charts */}
        {!loading && chartData.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">درآمد ماهانه (میلیون تومان)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full min-w-0 overflow-hidden h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={v => (v / 1000000).toFixed(1)} />
                      <Tooltip
                        formatter={(v: number) => [formatPrice(v), 'درآمد']}
                        contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6 }}
                      />
                      <Bar dataKey="درآمد" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">روند درآمد</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full min-w-0 overflow-hidden h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={v => (v / 1000000).toFixed(1)} />
                      <Tooltip
                        formatter={(v: number) => [formatPrice(v), 'درآمد']}
                        contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6 }}
                      />
                      <Line type="monotone" dataKey="درآمد" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
