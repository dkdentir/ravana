import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getCustomCodes, upsertCustomCode, deleteCustomCode } from '@/services/api';
import type { CustomCode } from '@/types/types';
import { toast } from 'sonner';

const AdminCustomCodePage: React.FC = () => {
  const [codes, setCodes] = useState<CustomCode[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomCode | null>(null);
  const [form, setForm] = useState<Partial<CustomCode>>({
    page_target: 'all',
    code_type: 'css',
    code_content: '',
    is_active: true,
    description: '',
  });
  const [saving, setSaving] = useState(false);

  const load = async () => { setCodes(await getCustomCodes()); };
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ page_target: 'all', code_type: 'css', code_content: '', is_active: true, description: '' });
    setOpen(true);
  };

  const openEdit = (c: CustomCode) => {
    setEditing(c);
    setForm({ page_target: c.page_target, code_type: c.code_type, code_content: c.code_content, is_active: c.is_active, description: c.description || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    await upsertCustomCode(editing ? { ...form, id: editing.id } : form);
    toast.success(editing ? 'کد بروزرسانی شد' : 'کد ذخیره شد');
    setSaving(false);
    setOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteCustomCode(id);
    toast.success('کد حذف شد');
    load();
  };

  const typeColors: Record<string, string> = { css: 'bg-chart-1/15 text-chart-1', js: 'bg-chart-4/15 text-chart-4', html: 'bg-chart-2/15 text-chart-2' };

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">کد سفارشی</h1>
            <p className="text-sm text-muted-foreground">CSS، JavaScript یا HTML دلخواه به صفحات اضافه کنید</p>
          </div>
          <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />کد جدید</Button>
        </div>

        <div className="space-y-3">
          {codes.map(code => (
            <div key={code.id} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-mono uppercase ${typeColors[code.code_type]}`}>
                      {code.code_type}
                    </span>
                    <span className="text-xs text-muted-foreground">صفحه: {code.page_target}</span>
                    {!code.is_active && <Badge variant="secondary" className="text-xs">غیرفعال</Badge>}
                  </div>
                  {code.description && <p className="text-sm text-muted-foreground">{code.description}</p>}
                  <pre className="text-xs bg-muted rounded p-2 mt-2 overflow-x-auto max-h-24 font-mono">
                    {code.code_content.slice(0, 200)}{code.code_content.length > 200 ? '...' : ''}
                  </pre>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(code)}>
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
                        <AlertDialogTitle>حذف کد</AlertDialogTitle>
                        <AlertDialogDescription>آیا از حذف این کد اطمینان دارید؟</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="flex-row-reverse gap-2">
                        <AlertDialogAction onClick={() => handleDelete(code.id)} className="bg-destructive hover:bg-destructive/90">حذف</AlertDialogAction>
                        <AlertDialogCancel>لغو</AlertDialogCancel>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
          {codes.length === 0 && (
            <div className="text-center py-12 bg-card border border-border rounded-lg text-muted-foreground text-sm">
              هنوز کدی اضافه نشده
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'ویرایش کد' : 'کد سفارشی جدید'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>نوع کد</Label>
                <Select value={form.code_type} onValueChange={v => setForm(f => ({ ...f, code_type: v as any }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="css">CSS</SelectItem>
                    <SelectItem value="js">JavaScript</SelectItem>
                    <SelectItem value="html">HTML</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>هدف صفحه</Label>
                <Select value={form.page_target} onValueChange={v => setForm(f => ({ ...f, page_target: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه صفحات</SelectItem>
                    <SelectItem value="home">صفحه اصلی</SelectItem>
                    <SelectItem value="store">فروشگاه</SelectItem>
                    <SelectItem value="product">صفحه محصول</SelectItem>
                    <SelectItem value="cart">سبد خرید</SelectItem>
                    <SelectItem value="appointment">نوبت</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>توضیحات (اختیاری)</Label>
              <Input
                value={form.description || ''}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="مثلاً: افزودن چت آنلاین"
              />
            </div>
            <div className="space-y-2">
              <Label>کد</Label>
              <Textarea
                value={form.code_content || ''}
                onChange={e => setForm(f => ({ ...f, code_content: e.target.value }))}
                rows={10}
                className="ltr font-mono text-xs"
                placeholder={form.code_type === 'css' ? '/* کد CSS */' : form.code_type === 'js' ? '// کد JavaScript' : '<!-- HTML -->'}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>فعال</Label>
              <Switch checked={form.is_active || false} onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))} />
            </div>
          </div>
          <DialogFooter className="flex-row-reverse gap-2">
            <Button onClick={handleSave} disabled={saving || !form.code_content}>{saving ? 'ذخیره...' : 'ذخیره کد'}</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminCustomCodePage;
