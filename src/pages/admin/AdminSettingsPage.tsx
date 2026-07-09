import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getSiteSettings, updateMultipleSettings } from '@/services/api';
import { supabase } from '@/db/supabase';
import { useSettings } from '@/contexts/SettingsContext';
import { toast } from 'sonner';

const AdminSettingsPage: React.FC = () => {
  const { refresh } = useSettings();
  const [values, setValues] = useState<Record<string, string>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSiteSettings().then(s => {
      setValues(s);
      setLogoPreview(s.site_logo_url || '');
    });
  }, []);

  const set = (key: string, value: string) => setValues(v => ({ ...v, [key]: value }));

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setLogoFile(file); setLogoPreview(URL.createObjectURL(file)); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (logoFile) {
        const { data } = await supabase.storage.from('site-assets').upload(`logo-${Date.now()}.${logoFile.name.split('.').pop()}`, logoFile, { upsert: true });
        if (data) {
          const { data: u } = supabase.storage.from('site-assets').getPublicUrl(data.path);
          values.site_logo_url = u.publicUrl;
          setValues(v => ({ ...v, site_logo_url: u.publicUrl }));
        }
      }
      await updateMultipleSettings(values);
      await refresh();
      toast.success('تنظیمات ذخیره شد');
    } catch {
      toast.error('خطا در ذخیره تنظیمات');
    }
    setSaving(false);
  };

  const section = (title: string, fields: { key: string; label: string; placeholder?: string; multiline?: boolean }[]) => (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {fields.map(f => (
          <div key={f.key} className="space-y-2">
            <Label>{f.label}</Label>
            {f.multiline ? (
              <Textarea value={values[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} rows={3} />
            ) : (
              <Input value={values[f.key] || ''} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-5">
        <h1 className="text-xl font-bold">تنظیمات عمومی</h1>

        {section('اطلاعات سایت', [
          { key: 'site_name', label: 'نام سایت', placeholder: 'روانا' },
          { key: 'site_tagline', label: 'توضیح کوتاه', placeholder: 'پلتفرم جامع سلامت روان' },
          { key: 'about_text', label: 'متن درباره ما', multiline: true },
        ])}

        {/* Logo */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">لوگو</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              {logoPreview && (
                <img src={logoPreview} alt="لوگو" className="h-16 w-auto object-contain border border-border rounded-md p-1" />
              )}
              <div className="flex-1">
                <Input type="file" accept="image/*" onChange={handleLogoChange} className="mb-2" />
                <p className="text-xs text-muted-foreground mb-1">یا آدرس لوگو را وارد کنید:</p>
                <Input
                  value={values.site_logo_url || ''}
                  onChange={e => { set('site_logo_url', e.target.value); setLogoPreview(e.target.value); }}
                  placeholder="https://..."
                  className="ltr"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {section('اطلاعات تماس', [
          { key: 'contact_phone', label: 'تلفن', placeholder: '021-12345678' },
          { key: 'contact_email', label: 'ایمیل', placeholder: 'info@example.com' },
          { key: 'contact_address', label: 'آدرس', placeholder: 'تهران، ...' },
          { key: 'contact_whatsapp', label: 'واتس‌اپ', placeholder: '+989...' },
          { key: 'contact_instagram', label: 'اینستاگرام', placeholder: '@your_account' },
          { key: 'contact_telegram', label: 'تلگرام', placeholder: '@your_channel' },
        ])}

        {section('پرداخت', [
          { key: 'zarinpal_merchant_id', label: 'کد مرچنت زرین‌پال', placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
          { key: 'zarinpal_sandbox', label: 'حالت تست (yes/no)', placeholder: 'yes' },
        ])}

        {section('سئو', [
          { key: 'seo_title', label: 'عنوان سئو', placeholder: 'روانا — پلتفرم سلامت روان' },
          { key: 'seo_description', label: 'توضیحات متا', multiline: true },
          { key: 'google_analytics_id', label: 'Google Analytics ID', placeholder: 'G-XXXXXXXXXX' },
        ])}

        <div className="flex justify-end pb-6">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettingsPage;
