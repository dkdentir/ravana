import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getSiteSettings, updateMultipleSettings } from '@/services/api';
import { useSettings } from '@/contexts/SettingsContext';
import { toast } from 'sonner';

// Predefined themes
const THEMES = [
  { id: 'default', name: 'کلاسیک', primary: '220 13% 15%', bg: '0 0% 100%', accent: '210 40% 40%' },
  { id: 'warm', name: 'گرم', primary: '25 80% 40%', bg: '30 20% 98%', accent: '15 70% 50%' },
  { id: 'sage', name: 'سبز آرام', primary: '155 35% 30%', bg: '150 15% 97%', accent: '155 40% 45%' },
  { id: 'lavender', name: 'بنفش ملایم', primary: '270 40% 35%', bg: '270 10% 98%', accent: '280 45% 50%' },
  { id: 'ocean', name: 'اقیانوسی', primary: '210 60% 30%', bg: '210 15% 98%', accent: '200 55% 45%' },
];

const AdminThemePage: React.FC = () => {
  const { refresh } = useSettings();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('default');

  useEffect(() => {
    getSiteSettings().then(s => {
      setValues(s);
      setSelectedTheme(s.theme_id || 'default');
    });
  }, []);

  const applyTheme = (theme: typeof THEMES[0]) => {
    setSelectedTheme(theme.id);
    setValues(v => ({
      ...v,
      theme_id: theme.id,
      theme_primary: theme.primary,
      theme_bg: theme.bg,
      theme_accent: theme.accent,
    }));
    // Apply to CSS vars immediately for preview
    document.documentElement.style.setProperty('--primary', theme.primary);
    document.documentElement.style.setProperty('--background', theme.bg);
    document.documentElement.style.setProperty('--accent', theme.accent);
  };

  const handleSave = async () => {
    setSaving(true);
    await updateMultipleSettings(values);
    await refresh();
    toast.success('تم ذخیره شد');
    setSaving(false);
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl space-y-5">
        <h1 className="text-xl font-bold">تم و ظاهر</h1>

        {/* Preset themes */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">تم‌های آماده</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {THEMES.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => applyTheme(theme)}
                  className={`flex items-center gap-3 px-4 py-3 border-2 rounded-lg transition-all ${
                    selectedTheme === theme.id ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <div className="flex gap-1">
                    <div className="w-5 h-5 rounded-full border border-border" style={{ background: `hsl(${theme.primary})` }} />
                    <div className="w-5 h-5 rounded-full border border-border" style={{ background: `hsl(${theme.bg})` }} />
                    <div className="w-5 h-5 rounded-full border border-border" style={{ background: `hsl(${theme.accent})` }} />
                  </div>
                  <span className="text-sm font-medium">{theme.name}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Custom colors */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">رنگ‌های سفارشی (HSL)</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-4">
            {[
              { key: 'theme_primary', label: 'رنگ اصلی (Primary)', placeholder: '220 13% 15%' },
              { key: 'theme_bg', label: 'رنگ پس‌زمینه', placeholder: '0 0% 100%' },
              { key: 'theme_accent', label: 'رنگ تأکید (Accent)', placeholder: '210 40% 40%' },
              { key: 'theme_muted', label: 'رنگ ملایم (Muted)', placeholder: '210 20% 95%' },
            ].map(f => (
              <div key={f.key} className="space-y-2">
                <Label>{f.label}</Label>
                <Input
                  value={values[f.key] || ''}
                  onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="ltr"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Font */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">فونت</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>فونت اصلی</Label>
              <div className="flex flex-wrap gap-2">
                {['Vazir', 'Sahel', 'Pelak', 'Dana', 'IRANSans'].map(f => (
                  <button
                    key={f}
                    onClick={() => setValues(v => ({ ...v, theme_font: f }))}
                    className={`px-4 py-2 border rounded-md text-sm transition-colors ${
                      (values.theme_font || 'Vazir') === f ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:bg-muted'
                    }`}
                    style={{ fontFamily: f }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pb-6">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'در حال ذخیره...' : 'ذخیره تم'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminThemePage;
