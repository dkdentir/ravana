import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import type { SiteSettings } from '@/types/types';

interface SettingsContextType {
  settings: SiteSettings;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: {},
  loading: true,
  refresh: async () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    const { data } = await supabase.from('site_settings').select('key, value').limit(100);
    if (data) {
      const map: SiteSettings = {};
      data.forEach(row => { map[row.key] = row.value ?? ''; });
      setSettings(map);
    }
    setLoading(false);
  };

  useEffect(() => { fetchSettings(); }, []);

  // Apply custom CSS from DB
  useEffect(() => {
    const applyCustomCode = async () => {
      const { data } = await supabase
        .from('custom_codes')
        .select('*')
        .eq('is_active', true)
        .eq('code_type', 'css')
        .limit(20);
      if (data && data.length > 0) {
        const existingStyle = document.getElementById('custom-site-css');
        if (existingStyle) existingStyle.remove();
        const styleEl = document.createElement('style');
        styleEl.id = 'custom-site-css';
        styleEl.textContent = data.map(d => d.code_content).join('\n');
        document.head.appendChild(styleEl);
      }
    };
    applyCustomCode();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
