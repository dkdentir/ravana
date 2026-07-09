import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllBannersAdmin, upsertBanner, deleteBanner } from '@/services/api';
import type { Banner } from '@/types/types';
import { toast } from 'sonner';

const AdminBannersPage: React.FC = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<Partial<Banner>>({ image_url: '', title: '', subtitle: '', link_url: '', button_text: '', is_active: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);

  const load = async () => setBanners(await getAllBannersAdmin());
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ image_url: '', title: '', subtitle: '', link_url: '', button_text: '', is_active: true, sort_order: banners.length + 1 });
    setOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({ image_url: b.image_url, title: b.title || '', subtitle: b.subtitle || '', link_url: b.link_url || '', button_text: b.button_text || '', is_active: b.is_active, sort_order: b.sort_order });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.image_url) { toast.error('آدرس تصویر الزامی است'); return; }
    setSaving(true);
    await upsertBanner(editing ? { ...form, id: editing.id } : form);
    toast.success(editing ? 'بنر بروزرسانی شد' : 'بنر ایجاد شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteBanner(id);
    toast.success('بنر حذف شد');
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-4xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">بنرها</h1>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />بنر جدید</Button>
        </div>

        <div className="space-y-3">
          {banners.map(b => (
            <div key={b.id} className="bg-card border border-border rounded-lg p-4 flex gap-4">
              <img src={b.image_url} alt={b.title || ''} className="w-24 h-16 object-cover rounded-md shrink-0 bg-muted" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{b.title || '(بدون عنوان)'}</p>
                {b.subtitle && <p className="text-xs text-muted-foreground">{b.subtitle}</p>}
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${b.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {b.is_active ? 'فعال' : 'غیرفعال'}
                  </span>
                  <span className="text-xs text-muted-foreground">ترتیب: {b.sort_order}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(b)}><Pencil className="w-3.5 h-3.5" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف بنر</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف این بنر اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => handleDelete(b.id)} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {banners.length === 0 && <div className="text-center py-10 bg-card border border-border rounded-lg text-muted-foreground text-sm">بنری اضافه نشده</div>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'ویرایش بنر' : 'بنر جدید'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>آدرس تصویر <span className="text-destructive">*</span></Label>
              <Input value={form.image_url || ''} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} placeholder="https://..." className="ltr" />
              {form.image_url && <img src={form.image_url} alt="" className="w-full h-32 object-cover rounded-md" />}
            </div>
            {[
              { key: 'title', label: 'عنوان', placeholder: 'عنوان بنر' },
              { key: 'subtitle', label: 'زیرعنوان', placeholder: 'توضیح کوتاه' },
              { key: 'button_text', label: 'متن دکمه', placeholder: 'مثلاً: مشاهده بیشتر' },
              { key: 'link_url', label: 'لینک', placeholder: '/store' },
            ].map(f => (
              <div key={f.key} className="space-y-2">
                <Label>{f.label}</Label>
                <Input value={(form as any)[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>ترتیب نمایش</Label>
                <Input type="number" value={form.sort_order || 0} onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) }))} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>فعال</Label>
              <Switch checked={form.is_active || false} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            </div>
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

export default AdminBannersPage;
