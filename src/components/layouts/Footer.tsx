import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/contexts/SettingsContext';
import { getTrustBadges } from '@/services/api';
import type { TrustBadge } from '@/types/types';

const Footer: React.FC = () => {
  const { settings } = useSettings();
  const [badges, setBadges] = useState<TrustBadge[]>([]);

  useEffect(() => { getTrustBadges().then(setBadges); }, []);

  const siteName = settings.site_name || 'روانا';

  return (
    <footer className="bg-muted/40 border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <h3 className="text-lg font-bold mb-3">{siteName}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {settings.site_tagline || 'پلتفرم جامع سلامت روان'}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold mb-4">دسترسی سریع</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/store" className="hover:text-foreground transition-colors">فروشگاه</Link></li>
              <li><Link to="/appointment" className="hover:text-foreground transition-colors">رزرو نوبت</Link></li>
              <li><Link to="/store?type=article" className="hover:text-foreground transition-colors">مقالات روانشناسی</Link></li>
              <li><Link to="/store?type=video" className="hover:text-foreground transition-colors">فیلم‌های آموزشی</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-sm font-semibold mb-4">اطلاعات</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-foreground transition-colors">درباره ما</Link></li>
              <li><Link to="/contact" className="hover:text-foreground transition-colors">تماس با ما</Link></li>
              <li><Link to="/dashboard" className="hover:text-foreground transition-colors">پنل کاربری</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold mb-4">تماس با ما</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {settings.contact_phone && <li>{settings.contact_phone}</li>}
              {settings.contact_email && <li>{settings.contact_email}</li>}
              {settings.contact_address && <li>{settings.contact_address}</li>}
            </ul>
          </div>
        </div>

        {/* Trust badges + copyright */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteName} — تمامی حقوق محفوظ است
          </p>
          {badges.length > 0 && (
            <div className="flex items-center gap-3">
              {badges.map(badge => (
                <a
                  key={badge.id}
                  href={badge.link_url || '#'}
                  target="_blank"
                  rel="noreferrer"
                  title={badge.name}
                >
                  {badge.badge_code ? (
                    <div dangerouslySetInnerHTML={{ __html: badge.badge_code }} />
                  ) : badge.image_url ? (
                    <img src={badge.image_url} alt={badge.name} className="h-10 w-auto object-contain opacity-80 hover:opacity-100 transition-opacity" />
                  ) : (
                    <span className="text-xs border border-border rounded px-2 py-1">{badge.name}</span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
