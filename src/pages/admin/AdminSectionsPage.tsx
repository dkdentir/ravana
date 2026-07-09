import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllSectionsAdmin, upsertSection, deleteSection } from '@/services/api';
import type { HomepageSection } from '@/types/types';
import { toast } from 'sonner';

const SECTION_TYPES: { value: HomepageSection['section_type']; label: string }[] = [
  { value: 'banner', label: 'بنر' },
  { value: 'featured_products', label: 'محصولات ویژه' },
  { value: 'categories', label: 'دسته‌بندی‌ها' },
  { value: 'special_offers', label: 'پیشنهادهای ویژه' },
  { value: 'consultants', label: 'مشاوران' },
  { value: 'testimonials', label: 'نظرات کاربران' },
  { value: 'custom_html', label: 'HTML سفارشی' },
];

const AdminSectionsPage: React.FC = () => {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<HomepageSection | null>(null);
  const [form, setForm] = useState<Partial<HomepageSection>>({
    section_type: 'featured_products', title: '', subtitle: '', is_active: true, sort_order: 0,
  });
  const [saving, setSaving] = useState(false);

  const load = async () => setSections(await getAllSectionsAdmin());
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ section_type: 'featured_products', title: '', subtitle: '', is_active: true, sort_order: sections.length + 1 });
    setOpen(true);
  };

  const openEdit = (s: HomepageSection) => {
    setEditing(s);
    setForm({ section_type: s.section_type, title: s.title || '', subtitle: s.subtitle || '', is_active: s.is_active, sort_order: s.sort_order });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    await upsertSection(editing ? { ...form, id: editing.id } : form);
    toast.success(editing ? 'بخش بروزرسانی شد' : 'بخش ایجاد شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  const sectionTypeLabel = (t: string) => SECTION_TYPES.find(s => s.value === t)?.label || t;

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">بخش‌های صفحه اصلی</h1>
            <p className="text-sm text-muted-foreground">ترتیب و محتوای بخش‌های صفحه اصلی را مدیریت کنید</p>
          </div>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />بخش جدید</Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {sections
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((s, idx) => (
            <div key={s.id} className={`flex items-center gap-4 px-4 py-3 ${idx < sections.length - 1 ? 'border-b border-border' : ''}`}>
              <span className="text-muted-foreground text-sm w-6 shrink-0">{s.sort_order}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{s.title || sectionTypeLabel(s.section_type)}</p>
                <p className="text-xs text-muted-foreground">{sectionTypeLabel(s.section_type)}{s.subtitle ? ` · ${s.subtitle}` : ''}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${s.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                {s.is_active ? 'فعال' : 'غیرفعال'}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف بخش</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف این بخش اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => { deleteSection(s.id); toast.success('بخش حذف شد'); load(); }} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {sections.length === 0 && <div className="text-center py-10 text-muted-foreground text-sm">بخشی تعریف نشده</div>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'ویرایش بخش' : 'بخش جدید'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>نوع بخش</Label>
              <Select value={form.section_type} onValueChange={v => setForm(f => ({ ...f, section_type: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SECTION_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>عنوان</Label><Input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-2"><Label>زیرعنوان</Label><Input value={form.subtitle || ''} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} /></div>
            <div className="space-y-2"><Label>ترتیب</Label><Input type="number" value={form.sort_order || 0} onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) }))} /></div>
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

export default AdminSectionsPage;
