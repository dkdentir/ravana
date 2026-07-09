import React, { useEffect, useState } from 'react';
import { Shield, Plus, Trash2, GripVertical, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

interface TrustBadge {
  id: string;
  name: string;
  image_url: string;
  link_url: string | null;
  badge_code: string | null;
  is_active: boolean;
  sort_order: number;
}

interface BadgeForm {
  name: string;
  image_url: string;
  link_url: string;
  badge_code: string;
  is_active: boolean;
}

const emptyForm: BadgeForm = { name: '', image_url: '', link_url: '', badge_code: '', is_active: true };

const AdminBadgesPage: React.FC = () => {
  const [badges, setBadges] = useState<TrustBadge[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TrustBadge | null>(null);
  const [form, setForm] = useState<BadgeForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchBadges = async () => {
    const { data } = await supabase
      .from('trust_badges')
      .select('*')
      .order('sort_order', { ascending: true });
    setBadges(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchBadges(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (badge: TrustBadge) => {
    setEditing(badge);
    setForm({
      name: badge.name,
      image_url: badge.image_url,
      link_url: badge.link_url ?? '',
      badge_code: badge.badge_code ?? '',
      is_active: badge.is_active,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.image_url.trim()) {
      toast.error('عنوان و آدرس تصویر الزامی است');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      image_url: form.image_url.trim(),
      link_url: form.link_url.trim() || null,
      badge_code: form.badge_code.trim() || null,
      is_active: form.is_active,
    };
    if (editing) {
      const { error } = await supabase.from('trust_badges').update(payload).eq('id', editing.id);
      if (error) { toast.error('خطا در ویرایش'); }
      else { toast.success('نماد اعتماد ویرایش شد'); }
    } else {
      const { error } = await supabase.from('trust_badges').insert({
        ...payload,
        sort_order: badges.length,
      });
      if (error) { toast.error('خطا در افزودن'); }
      else { toast.success('نماد اعتماد افزوده شد'); }
    }
    setSaving(false);
    setDialogOpen(false);
    fetchBadges();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('trust_badges').delete().eq('id', id);
    if (error) toast.error('خطا در حذف');
    else { toast.success('حذف شد'); fetchBadges(); }
  };

  const toggleActive = async (badge: TrustBadge) => {
    await supabase.from('trust_badges').update({ is_active: !badge.is_active }).eq('id', badge.id);
    fetchBadges();
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-muted-foreground" />
            <div>
              <h1 className="text-xl font-bold">نمادهای اعتماد</h1>
              <p className="text-sm text-muted-foreground">اینماد، رتبه‌بندی و نمادهای اعتماد صفحه اصلی را مدیریت کنید</p>
            </div>
          </div>
          <Button onClick={openCreate} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            افزودن نماد
          </Button>
        </div>

        {/* Badge list */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {loading ? '...' : `${badges.length} نماد`}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : badges.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                هنوز نماد اعتمادی اضافه نشده است
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {badges.map(badge => (
                  <li key={badge.id} className="flex items-center gap-4 px-4 py-3">
                    <GripVertical className="w-4 h-4 text-muted-foreground shrink-0 cursor-grab" />
                    {/* Preview */}
                    <div className="w-12 h-12 shrink-0 rounded border border-border overflow-hidden bg-muted flex items-center justify-center">
                      {badge.image_url ? (
                        <img src={badge.image_url} alt={badge.name} className="w-full h-full object-contain" />
                      ) : (
                        <Shield className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{badge.name}</p>
                      {badge.link_url && (
                        <a
                          href={badge.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mt-0.5"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {badge.link_url}
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Switch
                        checked={badge.is_active}
                        onCheckedChange={() => toggleActive(badge)}
                      />
                      <Button variant="ghost" size="sm" onClick={() => openEdit(badge)} className="text-xs h-8 px-3">
                        ویرایش
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                          <AlertDialogHeader>
                            <AlertDialogTitle>حذف نماد اعتماد؟</AlertDialogTitle>
                            <AlertDialogDescription>این عمل قابل بازگشت نیست.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>انصراف</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(badge.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              حذف
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground mt-4">
          نمادهای فعال در بخش اعتماد صفحه اصلی نمایش داده می‌شوند.
        </p>
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'ویرایش نماد اعتماد' : 'افزودن نماد اعتماد'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="badge-name">عنوان *</Label>
              <Input
                id="badge-name"
                placeholder="مثال: اینماد"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="badge-code">کد اسکریپت (اختیاری)</Label>
              <Input
                id="badge-code"
                placeholder="کد embed اینماد..."
                value={form.badge_code}
                onChange={e => setForm(f => ({ ...f, badge_code: e.target.value }))}
                dir="ltr"
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">کد اسکریپت ارائه‌شده توسط اینماد یا سایر نمادها</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="badge-image">آدرس تصویر *</Label>
              <Input
                id="badge-image"
                placeholder="https://..."
                value={form.image_url}
                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                dir="ltr"
                className="font-mono text-sm"
              />
              {form.image_url && (
                <div className="mt-1 w-16 h-16 border border-border rounded bg-muted overflow-hidden flex items-center justify-center">
                  <img src={form.image_url} alt="پیش‌نمایش" className="w-full h-full object-contain" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="badge-link">لینک (اختیاری)</Label>
              <Input
                id="badge-link"
                placeholder="https://trustseal.enamad.ir/..."
                value={form.link_url}
                onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))}
                dir="ltr"
                className="font-mono text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <Switch
                id="badge-active"
                checked={form.is_active}
                onCheckedChange={v => setForm(f => ({ ...f, is_active: v }))}
              />
              <Label htmlFor="badge-active" className="cursor-pointer">نمایش در صفحه اصلی</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>انصراف</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminBadgesPage;
