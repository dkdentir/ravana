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
import { getShippingMethods, upsertShippingMethod, deleteShippingMethod } from '@/services/api';
import type { ShippingMethod } from '@/types/types';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';

const AdminShippingPage: React.FC = () => {
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ShippingMethod | null>(null);
  const [form, setForm] = useState<Partial<ShippingMethod>>({ name: '', description: '', price: 0, estimated_days: null, is_active: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);

  const load = async () => setMethods(await getShippingMethods());
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: 0, estimated_days: null, is_active: true, sort_order: methods.length + 1 });
    setOpen(true);
  };

  const openEdit = (m: ShippingMethod) => {
    setEditing(m);
    setForm({ name: m.name, description: m.description || '', price: m.price, estimated_days: m.estimated_days, is_active: m.is_active, sort_order: m.sort_order });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast.error('نام الزامی است'); return; }
    setSaving(true);
    await upsertShippingMethod(editing ? { ...form, id: editing.id } : form);
    toast.success(editing ? 'روش ارسال بروزرسانی شد' : 'روش ارسال ایجاد شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">روش‌های ارسال</h1>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />روش جدید</Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {methods.map((m, idx) => (
            <div key={m.id} className={`flex items-center gap-4 px-4 py-4 ${idx < methods.length - 1 ? 'border-b border-border' : ''}`}>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{m.name}</p>
                {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-semibold">{m.price === 0 ? 'رایگان' : formatPrice(m.price)}</span>
                  {m.estimated_days && <span className="text-xs text-muted-foreground">{m.estimated_days} روز</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${m.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {m.is_active ? 'فعال' : 'غیرفعال'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف روش ارسال</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف «{m.name}» اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => { deleteShippingMethod(m.id); toast.success('حذف شد'); load(); }} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {methods.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">روش ارسالی تعریف نشده</div>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'ویرایش روش ارسال' : 'روش ارسال جدید'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>نام <span className="text-destructive">*</span></Label><Input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>توضیحات</Label><Input value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>قیمت (تومان)</Label><Input type="number" min="0" value={form.price || 0} onChange={e => setForm(f => ({ ...f, price: parseInt(e.target.value) || 0 }))} /></div>
              <div className="space-y-2"><Label>روز تحویل</Label><Input type="number" min="0" value={form.estimated_days || ''} onChange={e => setForm(f => ({ ...f, estimated_days: parseInt(e.target.value) || null }))} /></div>
            </div>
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

export default AdminShippingPage;
