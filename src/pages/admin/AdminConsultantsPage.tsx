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
import { getAllConsultantsAdmin, upsertConsultant, deleteConsultant } from '@/services/api';
import type { Consultant } from '@/types/types';
import { toast } from 'sonner';

const AdminConsultantsPage: React.FC = () => {
  const [items, setItems] = useState<Consultant[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Consultant | null>(null);
  const [form, setForm] = useState<Partial<Consultant> & { specializations_text?: string }>({
    name: '', title: '', bio: '', avatar_url: '', is_active: true, sort_order: 0, specializations_text: '',
  });
  const [saving, setSaving] = useState(false);

  const load = async () => setItems(await getAllConsultantsAdmin());
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', title: '', bio: '', avatar_url: '', is_active: true, sort_order: items.length + 1, specializations_text: '' });
    setOpen(true);
  };

  const openEdit = (c: Consultant) => {
    setEditing(c);
    setForm({
      name: c.name, title: c.title || '', bio: c.bio || '', avatar_url: c.avatar_url || '',
      is_active: c.is_active, sort_order: c.sort_order,
      specializations_text: (c.specializations || []).join(', '),
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast.error('نام الزامی است'); return; }
    setSaving(true);
    const { specializations_text, ...rest } = form;
    const specializations = (specializations_text || '').split(',').map(s => s.trim()).filter(Boolean);
    await upsertConsultant(editing ? { ...rest, specializations, id: editing.id } : { ...rest, specializations });
    toast.success(editing ? 'مشاور بروزرسانی شد' : 'مشاور ایجاد شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-4xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">مشاوران</h1>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />مشاور جدید</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {items.map(c => (
            <div key={c.id} className="bg-card border border-border rounded-lg p-4 flex gap-4">
              {c.avatar_url ? (
                <img src={c.avatar_url} alt={c.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center font-bold text-lg shrink-0">{c.name.charAt(0)}</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{c.name}</p>
                {c.title && <p className="text-xs text-muted-foreground">{c.title}</p>}
                {c.specializations && <p className="text-xs text-muted-foreground mt-1">{c.specializations.join(' · ')}</p>}
              </div>
              <div className="flex items-start gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف مشاور</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف «{c.name}» اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => { deleteConsultant(c.id); toast.success('حذف شد'); load(); }} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'ویرایش مشاور' : 'مشاور جدید'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>نام <span className="text-destructive">*</span></Label><Input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>عنوان تخصصی</Label><Input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="مثلاً: روانشناس بالینی" /></div>
            <div className="space-y-2"><Label>آدرس تصویر</Label><Input value={form.avatar_url || ''} onChange={e => setForm(f => ({ ...f, avatar_url: e.target.value }))} className="ltr" placeholder="https://..." /></div>
            <div className="space-y-2"><Label>بیوگرافی</Label><Textarea value={form.bio || ''} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3} /></div>
            <div className="space-y-2"><Label>تخصص‌ها (با کاما جدا کنید)</Label><Input value={form.specializations_text || ''} onChange={e => setForm(f => ({ ...f, specializations_text: e.target.value }))} placeholder="اضطراب, افسردگی, روابط" /></div>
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

export default AdminConsultantsPage;
