import React from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/contexts/SettingsContext';
import MainLayout from '@/components/layouts/MainLayout';

const AboutPage: React.FC = () => {
  const { settings } = useSettings();
  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">درباره ما</h1>
        <div className="prose prose-sm max-w-none text-foreground leading-relaxed space-y-4">
          <p className="text-muted-foreground text-lg">
            {settings.about_text || 'روانا یک پلتفرم جامع سلامت روان است که با هدف دسترسی آسان به خدمات روانشناسی تاسیس شده است.'}
          </p>
          <p>
            ما بر این باوریم که سلامت روان به اندازه سلامت جسم اهمیت دارد. تیم متخصصان ما متشکل از روانشناسان و روانپزشکان مجرب است که آماده‌اند در هر مرحله از زندگی کنارتان باشند.
          </p>
          <div className="grid grid-cols-3 gap-6 my-8">
            {[
              { value: '+۵۰۰', label: 'مشتری راضی' },
              { value: '+۱۰۰', label: 'مقاله تخصصی' },
              { value: '+۵۰', label: 'فیلم آموزشی' },
            ].map(stat => (
              <div key={stat.label} className="text-center p-4 bg-muted/40 rounded-lg">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AboutPage;
