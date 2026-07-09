import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAllCategoriesAdmin, createCategory, updateCategory, deleteCategory } from '@/services/api';
import type { Category } from '@/types/types';
import { generateSlug } from '@/lib/utils';
import { toast } from 'sonner';

const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', icon: '', is_active: true });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await getAllCategoriesAdmin();
    setCategories(data);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', icon: '', is_active: true });
    setOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug, icon: cat.icon || '', is_active: cat.is_active });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editing) {
      await updateCategory(editing.id, form);
      toast.success('دسته‌بندی بروزرسانی شد');
    } else {
      await createCategory({ ...form, sort_order: categories.length + 1 });
      toast.success('دسته‌بندی ایجاد شد');
    }
    setSaving(false);
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteCategory(id);
    toast.success('دسته‌بندی حذف شد');
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">دسته‌بندی‌ها</h1>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />دسته جدید</Button>
        </div>

        <div className="bg-card border border-border rounded-lg overflow-hidden">
          {categories.map((cat, idx) => (
            <div key={cat.id} className={`flex items-center gap-4 px-4 py-3 hover:bg-muted/40 transition-colors ${idx < categories.length - 1 ? 'border-b border-border' : ''}`}>
              <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
              {cat.icon && <span className="text-xl shrink-0">{cat.icon}</span>}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{cat.name}</p>
                <p className="text-xs text-muted-foreground ltr">{cat.slug}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${cat.is_active ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground'}`}>
                {cat.is_active ? 'فعال' : 'غیرفعال'}
              </span>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(cat)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف دسته‌بندی</AlertDialogTitle>
                      <AlertDialogDescription>آیا از حذف «{cat.name}» اطمینان دارید؟</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-row-reverse gap-2">
                      <AlertDialogAction onClick={() => handleDelete(cat.id)} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                      <AlertDialogCancel>لغو</AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="text-center py-10 text-muted-foreground text-sm">هنوز دسته‌بندی اضافه نشده</div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>نام دسته‌بندی</Label>
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: editing ? f.slug : generateSlug(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (یکتا)</Label>
              <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="ltr" />
            </div>
            <div className="space-y-2">
              <Label>آیکون (ایموجی)</Label>
              <Input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="مثلاً: 🧠" />
            </div>
            <div className="flex items-center justify-between">
              <Label>فعال</Label>
              <Switch checked={form.is_active} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            </div>
          </div>
          <DialogFooter className="flex-row-reverse gap-2">
            <Button onClick={handleSave} disabled={saving || !form.name}>{saving ? 'ذخیره...' : 'ذخیره'}</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
