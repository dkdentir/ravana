import React, { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllProfilesAdmin } from '@/services/api';
import type { Profile } from '@/types/types';
import { formatDate } from '@/lib/utils';

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    getAllProfilesAdmin(100, 0).then(({ data, count }) => {
      setUsers(data);
      setTotal(count);
      setLoading(false);
    });
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold">کاربران</h1>
          <p className="text-sm text-muted-foreground">{total} کاربر ثبت‌نام کرده</p>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-x-auto min-w-0">
          <table className="w-full min-w-[500px] text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground text-right">
                <th className="px-4 py-3 font-medium whitespace-nowrap">نام</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">موبایل</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">نقش</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">تاریخ عضویت</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {[...Array(4)].map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4" /></td>)}
                  </tr>
                ))
              ) : users.map(u => (
                <tr key={u.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {u.avatar_url ? (
                        <img src={u.avatar_url} alt={u.full_name || ''} className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                          {(u.full_name || '?').charAt(0)}
                        </div>
                      )}
                      <span>{u.full_name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap ltr">{u.phone || '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'admin' ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {u.role === 'admin' ? 'مدیر' : 'مشتری'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && users.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">کاربری یافت نشد</div>}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminUsersPage;
