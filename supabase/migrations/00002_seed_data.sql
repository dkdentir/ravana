
-- Seed Categories
INSERT INTO public.categories (name, slug, icon, sort_order) VALUES
('روانشناسی عمومی', 'general-psychology', '🧠', 1),
('روانشناسی کودک', 'child-psychology', '👶', 2),
('روانشناسی زوجین', 'couple-psychology', '💑', 3),
('اضطراب و استرس', 'anxiety-stress', '😰', 4),
('افسردگی', 'depression', '🌧', 5),
('مهارت‌های زندگی', 'life-skills', '🌱', 6),
('فیلم‌های آموزشی', 'educational-videos', '🎬', 7),
('مقالات', 'articles', '📚', 8);

-- Seed Consultants
INSERT INTO public.consultants (name, title, bio, avatar_url, specializations, sort_order) VALUES
('دکتر سارا محمدی', 'روانشناس بالینی', 'دکترای روانشناسی بالینی از دانشگاه تهران با ۱۵ سال سابقه مشاوره فردی و زوجین', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_cd25f842-1484-491a-a6f2-d79fd98974b5.jpg', ARRAY['اضطراب', 'افسردگی', 'زوجین'], 1),
('دکتر علی رضایی', 'روانپزشک و مشاور', 'متخصص روانپزشکی با تجربه ۱۲ سال در درمان اختلالات روانی و مشاوره خانواده', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_53251c84-d9da-446d-9d01-7e182c82306f.jpg', ARRAY['اختلالات خلقی', 'خانواده', 'نوجوانان'], 2);

-- Seed Appointment Topics
INSERT INTO public.appointment_topics (title, description, sort_order) VALUES
('اضطراب و استرس', 'مشاوره در زمینه مدیریت اضطراب و کاهش استرس', 1),
('افسردگی', 'ارزیابی و درمان علائم افسردگی', 2),
('روابط زوجین', 'مشاوره ازدواج و بهبود روابط زناشویی', 3),
('تربیت کودک', 'راهنمایی در مورد رشد و تربیت کودکان', 4),
('اختلالات شخصیتی', 'ارزیابی و مشاوره اختلالات شخصیتی', 5),
('مهارت‌های ارتباطی', 'بهبود مهارت‌های ارتباطی و اجتماعی', 6),
('بحران و فوریت', 'مشاوره در موقعیت‌های بحرانی', 7);

-- Seed Appointment Availability
INSERT INTO public.appointment_availability (consultant_id, day_of_week, start_time, end_time)
SELECT c.id, d.dow, t.st::time, t.et::time
FROM public.consultants c
CROSS JOIN (VALUES (0),(1),(2),(3),(4)) d(dow)
CROSS JOIN (VALUES ('09:00','10:00'),('10:00','11:00'),('11:00','12:00'),('14:00','15:00'),('15:00','16:00'),('16:00','17:00')) t(st, et);

-- Seed Products - Articles
INSERT INTO public.products (title, slug, description, price, original_price, product_type, image_url, is_active, is_featured, page_count, author) VALUES
('روانشناسی مثبت‌گرا: کلید خوشبختی', 'positive-psychology-happiness', 'این کتاب جامع به بررسی اصول روانشناسی مثبت‌گرا و نقش آن در بهبود کیفیت زندگی می‌پردازد. با ارائه تکنیک‌های عملی و علمی، یاد می‌گیرید چگونه شادی و رضایت را در زندگی خود افزایش دهید.', 180000, 250000, 'article', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_9b9690bf-f8dc-4c72-9dfd-dfdded0660a2.jpg', true, true, 280, 'دکتر سارا محمدی'),
('مدیریت اضطراب در دنیای مدرن', 'anxiety-management-modern', 'راهنمای جامع مدیریت اضطراب با رویکرد شناختی-رفتاری. شامل تمرین‌های تنفسی، ذهن‌آگاهی و تکنیک‌های آرام‌سازی.', 150000, 200000, 'article', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_d813ca27-10a6-4a0b-a364-806fb03194f6.jpg', true, true, 195, 'دکتر علی رضایی'),
('زوجین موفق: رمز ماندگاری عشق', 'successful-couples-guide', 'بررسی علمی عوامل موفقیت در زندگی مشترک و راهکارهای عملی برای تقویت پیوند زناشویی.', 220000, 280000, 'article', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_9b9690bf-f8dc-4c72-9dfd-dfdded0660a2.jpg', true, false, 320, 'دکتر سارا محمدی');

-- Seed Products - Videos
INSERT INTO public.products (title, slug, description, price, original_price, product_type, image_url, is_active, is_featured, duration_minutes, author) VALUES
('دوره جامع ذهن‌آگاهی و مدیتیشن', 'mindfulness-meditation-course', 'یک دوره کامل ۲۰ ساعته برای یادگیری تکنیک‌های ذهن‌آگاهی. مناسب برای مبتدیان و پیشرفته. شامل تمرین‌های عملی روزانه.', 350000, 500000, 'video', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_2d61273e-2eb5-4f28-a860-e3a5f589313f.jpg', true, true, 1200, 'دکتر سارا محمدی'),
('مهارت‌های ارتباطی موثر', 'effective-communication-skills', 'آموزش عملی مهارت‌های ارتباطی، زبان بدن و فن بیان در محیط کار و زندگی شخصی.', 280000, 380000, 'video', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_2d61273e-2eb5-4f28-a860-e3a5f589313f.jpg', true, false, 840, 'دکتر علی رضایی');

-- Seed Shipping Methods
INSERT INTO public.shipping_methods (name, description, price, estimated_days, sort_order) VALUES
('پست پیشتاز', 'ارسال سریع با پست پیشتاز ۲ تا ۳ روز کاری', 35000, 3, 1),
('پست سفارشی', 'ارسال با پست سفارشی ۵ تا ۷ روز کاری', 15000, 7, 2),
('تیپاکس', 'ارسال با تیپاکس ۱ تا ۲ روز کاری', 60000, 2, 3);

-- Seed Homepage Sections
INSERT INTO public.homepage_sections (section_type, title, subtitle, sort_order, is_active, content) VALUES
('banner', 'بنر اصلی', NULL, 1, true, '{}'),
('categories', 'دسته‌بندی‌ها', 'مرور همه موضوعات', 2, true, '{}'),
('featured_products', 'محصولات ویژه', 'بهترین‌های هفته', 3, true, '{}'),
('special_offers', 'پیشنهادهای ویژه', 'تخفیف‌های محدود', 4, true, '{}'),
('consultants', 'مشاوران ما', 'متخصصان برتر روانشناسی', 5, true, '{}');

-- Seed Banners
INSERT INTO public.banners (title, subtitle, image_url, button_text, link_url, is_active, sort_order) VALUES
('به دنیای سلامت روان خوش آمدید', 'مشاوره حرفه‌ای | مقالات تخصصی | فیلم‌های آموزشی', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_aa8e21c4-442c-471a-adfc-f4c0d0538e20.jpg', 'شروع کنید', '/store', true, 1);

-- Seed Site Settings
INSERT INTO public.site_settings (key, value, description) VALUES
('site_name', 'روانا', 'نام سایت'),
('site_tagline', 'پلتفرم جامع سلامت روان', 'شعار سایت'),
('site_logo_url', '', 'آدرس لوگوی سایت'),
('theme_primary_color', '#111827', 'رنگ اصلی تم'),
('theme_font', 'Vazir', 'فونت اصلی'),
('zarinpal_merchant_id', '', 'کد پذیرنده زرین‌پال'),
('contact_phone', '۰۲۱-۱۲۳۴۵۶۷۸', 'شماره تماس'),
('contact_email', 'info@ravana.ir', 'ایمیل تماس'),
('contact_address', 'تهران، خیابان ولیعصر', 'آدرس'),
('about_text', 'روانا یک پلتفرم جامع سلامت روان است که با هدف دسترسی آسان به خدمات روانشناسی تاسیس شده است.', 'درباره ما');

-- Seed Trust Badges
INSERT INTO public.trust_badges (name, image_url, link_url, is_active, sort_order) VALUES
('اینماد', 'https://img.enamad.ir/logo.png', 'https://enamad.ir', true, 1),
('ساماندهی', '', '', true, 2);

-- Seed Product Chapters
INSERT INTO public.product_chapters (product_id, title, sort_order)
SELECT p.id, ch.title, ch.ord FROM public.products p
CROSS JOIN (VALUES ('فصل اول: مبانی نظری', 1), ('فصل دوم: تکنیک‌های عملی', 2), ('فصل سوم: کاربرد در زندگی روزمره', 3), ('فصل چهارم: مطالعات موردی', 4)) ch(title, ord)
WHERE p.product_type = 'article';
