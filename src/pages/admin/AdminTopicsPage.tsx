import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllTopicsAdmin, upsertTopic, deleteTopic } from '@/services/api';
import type { AppointmentTopic } from '@/types/types';
import { toast } from 'sonner';

const AdminTopicsPage: React.FC = () => {
  const [topics, setTopics] = useState<AppointmentTopic[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AppointmentTopic | null>(null);
  const [form, setForm] = useState<Partial<AppointmentTopic>>({ title: '', description: '', is_active: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);

  const load = async () => setTopics(await getAllTopicsAdmin());
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', description: '', is_active: true, sort_order: topics.length + 1 });
    setOpen(true);
  };

  const openEdit = (t: AppointmentTopic) => {
    setEditing(t);
    setForm({ title: t.title, description: t.description || '', is_active: t.is_active, sort_order: t.sort_order });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title) { toast.error('عنوان الزامی است'); return; }
    setSaving(true);
    await upsertTopic(editing ? { ...form, id: editing.id } : form);
    toast.success(editing ? 'موضوع بروزرسانی شد' : 'موضوع ایجاد شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">موضوعات نوبت</h1>
            <p className="text-sm text-muted-foreground">موضوعات مشاوره که کاربران هنگام رزرو انتخاب می‌کنند</p>
          </div>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />موضوع جدید</Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {topics.map((t, idx) => (
            <div key={t.id} className={`flex items-center gap-4 px-4 py-3 ${idx < topics.length - 1 ? 'border-b border-border' : ''}`}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{t.title}</p>
                {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${t.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                {t.is_active ? 'فعال' : 'غیرفعال'}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(t)}><Pencil className="w-3.5 h-3.5" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف موضوع</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف «{t.title}» اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => { deleteTopic(t.id); toast.success('حذف شد'); load(); }} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {topics.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">موضوعی اضافه نشده</div>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'ویرایش موضوع' : 'موضوع جدید'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>عنوان <span className="text-destructive">*</span></Label><Input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-2"><Label>توضیحات</Label><Textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} /></div>
            <div className="flex items-center justify-between"><Label>فعال</Label><Switch checked={form.is_active || false} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} /></div>
          </div>
          <DialogFooter className="flex-row-reverse gap-2">
            <Button onClick={handleSave} disabled={saving}>{saving ? 'ذخیره...' : 'ذخیره'}</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminTopicsPage;
