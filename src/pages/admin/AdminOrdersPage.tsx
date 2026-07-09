import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllOrdersAdmin, updateOrderStatus } from '@/services/api';
import type { Order } from '@/types/types';
import { formatDate, formatPrice, getOrderStatusName } from '@/lib/utils';
import { toast } from 'sonner';

const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const load = async () => {
    setLoading(true);
    const { data, count } = await getAllOrdersAdmin(100, 0);
    setOrders(data);
    setTotal(count);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: string, status: Order['status']) => {
    await updateOrderStatus(id, status);
    toast.success('وضعیت سفارش تغییر کرد');
    load();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-warning/15 text-warning',
    paid: 'bg-success/15 text-success',
    processing: 'bg-info/15 text-info',
    shipped: 'bg-chart-2/15 text-chart-2',
    delivered: 'bg-success/15 text-success',
    cancelled: 'bg-destructive/15 text-destructive',
    refunded: 'bg-muted text-muted-foreground',
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold">سفارشات</h1>
          <p className="text-sm text-muted-foreground">{total} سفارش ثبت شده</p>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-x-auto min-w-0">
          <table className="w-full min-w-[650px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-right">
                <th className="px-4 py-3 font-medium whitespace-nowrap">شماره سفارش</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">تاریخ</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">مبلغ</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">وضعیت</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">تغییر وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {[...Array(5)].map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4" /></td>)}
                  </tr>
                ))
              ) : orders.map(order => (
                <tr key={order.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">{order.order_number || order.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(order.created_at)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatPrice(order.total_amount)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${statusColors[order.status]}`}>
                      {getOrderStatusName(order.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Select value={order.status} onValueChange={v => handleStatusChange(order.id, v as Order['status'])}>
                      <SelectTrigger className="h-7 text-xs w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].map(s => (
                          <SelectItem key={s} value={s} className="text-xs">{getOrderStatusName(s)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && orders.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">سفارشی ثبت نشده</div>}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminOrdersPage;
