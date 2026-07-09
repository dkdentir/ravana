import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, RotateCcw, Mail, CheckCircle, XCircle, Clock, AlertCircle, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/components/layouts/AdminLayout';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { formatRelativeTime } from '@/lib/utils';

interface EmailLog {
  id: string;
  email_type: string;
  recipient: string;
  subject: string;
  status: 'pending' | 'sent' | 'failed' | 'retrying';
  resend_id: string | null;
  reference_id: string | null;
  retry_count: number;
  last_error: string | null;
  sent_at: string | null;
  created_at: string;
}

const EMAIL_TYPE_LABELS: Record<string, string> = {
  order_confirmation:        'تأیید سفارش',
  appointment_confirmation:  'تأیید نوبت',
  appointment_reminder_24h:  'یادآوری ۲۴ ساعته',
  appointment_reminder_1h:   'یادآوری ۱ ساعته',
  appointment_cancellation:  'لغو نوبت',
};

const STATUS_CONFIG = {
  sent:     { label: 'ارسال شد',    icon: CheckCircle,  className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  failed:   { label: 'خطا',          icon: XCircle,      className: 'bg-red-50 text-red-700 border-red-200' },
  pending:  { label: 'در انتظار',    icon: Clock,        className: 'bg-amber-50 text-amber-700 border-amber-200' },
  retrying: { label: 'تلاش مجدد',   icon: AlertCircle,  className: 'bg-blue-50 text-blue-700 border-blue-200' },
};

const PAGE_SIZE = 20;

const AdminEmailLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [resending, setResending] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Stats
  const [stats, setStats] = useState({ total: 0, sent: 0, failed: 0, pending: 0 });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('email_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    if (typeFilter   !== 'all') query = query.eq('email_type', typeFilter);
    if (search.trim())          query = query.or(`recipient.ilike.%${search}%,subject.ilike.%${search}%`);

    const { data, count, error } = await query;
    setLoading(false);
    if (error) { toast.error('خطا در بارگذاری لاگ‌ها'); return; }
    setLogs((data ?? []) as EmailLog[]);
    setTotal(count ?? 0);
  }, [page, statusFilter, typeFilter, search]);

  const fetchStats = useCallback(async () => {
    const { data } = await supabase.from('email_logs').select('status');
    if (!data) return;
    const s = { total: data.length, sent: 0, failed: 0, pending: 0 };
    data.forEach(r => { if (r.status === 'sent') s.sent++; else if (r.status === 'failed') s.failed++; else s.pending++; });
    setStats(s);
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);
  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleResend = async (logId: string) => {
    setResending(logId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/resend-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token ?? ''}`,
          },
          body: JSON.stringify({ logId }),
        },
      );
      const result = await res.json() as { success?: boolean; error?: string };
      if (result.success) {
        toast.success('ایمیل مجدداً ارسال شد');
        fetchLogs();
        fetchStats();
      } else {
        toast.error(result.error ?? 'خطا در ارسال مجدد');
      }
    } catch {
      toast.error('خطا در ارسال مجدد');
    } finally {
      setResending(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">لاگ ایمیل‌ها</h1>
            <p className="text-sm text-muted-foreground mt-0.5">گزارش کامل ارسال ایمیل‌های سیستم</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { fetchLogs(); fetchStats(); }}>
            <RefreshCw className="w-4 h-4 ml-1" />
            بروزرسانی
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'کل ایمیل‌ها', value: stats.total, icon: Mail,         className: 'text-foreground' },
            { label: 'ارسال شده',    value: stats.sent,  icon: CheckCircle,  className: 'text-emerald-600' },
            { label: 'خطا',          value: stats.failed, icon: XCircle,     className: 'text-red-600' },
            { label: 'در انتظار',    value: stats.pending, icon: Clock,      className: 'text-amber-600' },
          ].map(s => (
            <Card key={s.label} className="shadow-none border">
              <CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`w-8 h-8 shrink-0 ${s.className}`} />
                <div>
                  <div className="text-2xl font-bold">{s.value.toLocaleString('fa-IR')}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card className="shadow-none border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Filter className="w-4 h-4" /> فیلتر
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="جستجو در گیرنده یا موضوع..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(0); }}
                  className="pr-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(0); }}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="sent">ارسال شده</SelectItem>
                  <SelectItem value="failed">خطا</SelectItem>
                  <SelectItem value="pending">در انتظار</SelectItem>
                  <SelectItem value="retrying">تلاش مجدد</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPage(0); }}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="نوع ایمیل" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه انواع</SelectItem>
                  {Object.entries(EMAIL_TYPE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="shadow-none border min-w-0">
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">نوع</TableHead>
                    <TableHead className="whitespace-nowrap">گیرنده</TableHead>
                    <TableHead className="whitespace-nowrap">موضوع</TableHead>
                    <TableHead className="whitespace-nowrap">وضعیت</TableHead>
                    <TableHead className="whitespace-nowrap">تلاش</TableHead>
                    <TableHead className="whitespace-nowrap">زمان</TableHead>
                    <TableHead className="whitespace-nowrap">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse w-20" /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : logs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        <Mail className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p>هیچ ایمیلی یافت نشد</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map(log => {
                      const statusCfg = STATUS_CONFIG[log.status] ?? STATUS_CONFIG.pending;
                      const StatusIcon = statusCfg.icon;
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="whitespace-nowrap">
                            <span className="text-xs font-medium">
                              {EMAIL_TYPE_LABELS[log.email_type] ?? log.email_type}
                            </span>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm font-mono">
                            {log.recipient}
                          </TableCell>
                          <TableCell className="whitespace-nowrap max-w-[200px]">
                            <span className="block truncate text-sm" title={log.subject}>
                              {log.subject}
                            </span>
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <Badge variant="outline" className={`text-xs gap-1 ${statusCfg.className}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusCfg.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-center">
                            {log.retry_count > 0 ? (
                              <span className="text-amber-600 font-medium">{log.retry_count.toLocaleString('fa-IR')}</span>
                            ) : '—'}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                            {log.sent_at
                              ? formatRelativeTime(log.sent_at)
                              : formatRelativeTime(log.created_at)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {log.status === 'failed' && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={resending === log.id}
                                onClick={() => handleResend(log.id)}
                                className="h-7 text-xs gap-1"
                              >
                                <RotateCcw className={`w-3 h-3 ${resending === log.id ? 'animate-spin' : ''}`} />
                                ارسال مجدد
                              </Button>
                            )}
                            {log.status !== 'failed' && (
                              <span className="text-xs text-muted-foreground">
                                {log.resend_id ? `ID: ${log.resend_id.slice(0, 8)}…` : '—'}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <span className="text-sm text-muted-foreground">
                  {total.toLocaleString('fa-IR')} ایمیل — صفحه {(page + 1).toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>قبلی</Button>
                  <Button size="sm" variant="outline" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>بعدی</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error detail (last failed log visible) */}
        {logs.some(l => l.status === 'failed' && l.last_error) && (
          <Card className="shadow-none border border-red-200 bg-red-50/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-red-700">جزئیات خطاها</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {logs.filter(l => l.status === 'failed' && l.last_error).slice(0, 3).map(l => (
                <div key={l.id} className="text-xs font-mono bg-white border border-red-100 rounded p-2 text-red-800 break-all">
                  <span className="font-semibold">{l.recipient}</span>: {l.last_error}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminEmailLogsPage;
