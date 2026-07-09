import React, { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllAppointmentsAdmin, updateAppointmentStatus } from '@/services/api';
import type { Appointment } from '@/types/types';
import { formatDate, getAppointmentStatusName } from '@/lib/utils';
import { toast } from 'sonner';

// Fire-and-forget cancellation email when admin cancels/reschedules
async function triggerCancellationEmail(appointmentId: string) {
  try {
    await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-appointment-email`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ appointmentId, emailType: 'cancellation' }),
      },
    );
  } catch {
    // Email failure must not block admin actions
  }
}

const AdminAppointmentsPage: React.FC = () => {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await getAllAppointmentsAdmin(100, 0);
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatus = async (id: string, status: Appointment['status']) => {
    await updateAppointmentStatus(id, status);
    toast.success('وضعیت تغییر کرد');
    // Send cancellation email when admin cancels an appointment
    if (status === 'cancelled') triggerCancellationEmail(id);
    load();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-warning/15 text-warning',
    confirmed: 'bg-success/15 text-success',
    cancelled: 'bg-destructive/15 text-destructive',
    completed: 'bg-muted text-muted-foreground',
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <h1 className="text-xl font-bold">نوبت‌ها</h1>
        <div className="bg-card border border-border rounded-lg overflow-x-auto min-w-0">
          <table className="w-full min-w-[650px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-right">
                <th className="px-4 py-3 font-medium whitespace-nowrap">مشاور</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">تاریخ</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">ساعت</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">موضوع</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">موبایل</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">وضعیت</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">تغییر</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {[...Array(7)].map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4" /></td>)}
                  </tr>
                ))
              ) : items.map(appt => (
                <tr key={appt.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap font-medium">{appt.consultants?.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(appt.appointment_date)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{appt.start_time.slice(0, 5)} — {appt.end_time.slice(0, 5)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{appt.appointment_topics?.title || '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap ltr">{appt.user_phone || '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs ${statusColors[appt.status]}`}>
                      {getAppointmentStatusName(appt.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Select value={appt.status} onValueChange={v => handleStatus(appt.id, v as Appointment['status'])}>
                      <SelectTrigger className="h-7 text-xs w-32"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['pending', 'confirmed', 'cancelled', 'completed'].map(s => (
                          <SelectItem key={s} value={s} className="text-xs">{getAppointmentStatusName(s)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && items.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">نوبتی ثبت نشده</div>}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAppointmentsPage;
