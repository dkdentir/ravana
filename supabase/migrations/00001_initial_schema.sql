
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Categories table
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  icon text,
  parent_id uuid REFERENCES public.categories(id),
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Products table
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  price numeric(12,0) NOT NULL DEFAULT 0,
  original_price numeric(12,0),
  product_type text NOT NULL DEFAULT 'physical' CHECK (product_type IN ('physical', 'article', 'video')),
  category_id uuid REFERENCES public.categories(id),
  image_url text,
  thumbnail_url text,
  stock_quantity int,
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_special_offer boolean NOT NULL DEFAULT false,
  page_count int,
  duration_minutes int,
  author text,
  publisher text,
  publish_year int,
  weight_grams int,
  dimensions text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Product attachments (PDFs, videos, preview files)
CREATE TABLE public.product_attachments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  attachment_type text NOT NULL CHECK (attachment_type IN ('main_pdf', 'preview_pdf', 'video', 'image')),
  file_url text NOT NULL,
  file_name text,
  file_size_bytes bigint,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.product_attachments ENABLE ROW LEVEL SECURITY;

-- Product chapters
CREATE TABLE public.product_chapters (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.product_chapters ENABLE ROW LEVEL SECURITY;

-- Product specifications (key-value pairs)
CREATE TABLE public.product_specs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  spec_key text NOT NULL,
  spec_value text NOT NULL,
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.product_specs ENABLE ROW LEVEL SECURITY;

-- Consultants
CREATE TABLE public.consultants (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  title text,
  bio text,
  avatar_url text,
  specializations text[],
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.consultants ENABLE ROW LEVEL SECURITY;

-- Appointment topics
CREATE TABLE public.appointment_topics (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.appointment_topics ENABLE ROW LEVEL SECURITY;

-- Appointment availability (recurring slots)
CREATE TABLE public.appointment_availability (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  consultant_id uuid NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  day_of_week int NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);
ALTER TABLE public.appointment_availability ENABLE ROW LEVEL SECURITY;

-- Appointments
CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  consultant_id uuid NOT NULL REFERENCES public.consultants(id),
  topic_id uuid REFERENCES public.appointment_topics(id),
  appointment_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes text,
  user_phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Shipping methods
CREATE TABLE public.shipping_methods (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  description text,
  price numeric(12,0) NOT NULL DEFAULT 0,
  estimated_days int,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.shipping_methods ENABLE ROW LEVEL SECURITY;

-- Orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number text UNIQUE NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  total_amount numeric(12,0) NOT NULL,
  shipping_amount numeric(12,0) NOT NULL DEFAULT 0,
  shipping_method_id uuid REFERENCES public.shipping_methods(id),
  shipping_address jsonb,
  payment_method text DEFAULT 'zarinpal',
  payment_ref text,
  zarinpal_authority text,
  paid_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Order items
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id),
  quantity int NOT NULL DEFAULT 1,
  unit_price numeric(12,0) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Cart items
CREATE TABLE public.cart_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Homepage sections (configurable)
CREATE TABLE public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_type text NOT NULL CHECK (section_type IN ('banner', 'featured_products', 'categories', 'special_offers', 'consultants', 'testimonials', 'custom_html')),
  title text,
  subtitle text,
  content jsonb,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;

-- Banners
CREATE TABLE public.banners (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text,
  subtitle text,
  image_url text NOT NULL,
  link_url text,
  button_text text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

-- Trust badges (Enamad etc.)
CREATE TABLE public.trust_badges (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  image_url text,
  link_url text,
  badge_code text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.trust_badges ENABLE ROW LEVEL SECURITY;

-- Site settings (key-value store)
CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value text,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Custom code per page/section
CREATE TABLE public.custom_codes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_target text NOT NULL,
  code_type text NOT NULL CHECK (code_type IN ('css', 'js', 'html')),
  code_content text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.custom_codes ENABLE ROW LEVEL SECURITY;

-- Order number auto-generation
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM()*9000+1000)::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL OR NEW.order_number = '')
  EXECUTE FUNCTION generate_order_number();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper: check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins can update all profiles" ON public.profiles FOR UPDATE USING (public.is_admin());
CREATE POLICY "System can insert profile" ON public.profiles FOR INSERT WITH CHECK (true);

-- Categories
CREATE POLICY "Anyone can view active categories" ON public.categories FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage categories" ON public.categories FOR ALL USING (public.is_admin());

-- Products
CREATE POLICY "Anyone can view active products" ON public.products FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage products" ON public.products FOR ALL USING (public.is_admin());

-- Product attachments - public read
CREATE POLICY "Anyone can view attachments" ON public.product_attachments FOR SELECT USING (true);
CREATE POLICY "Admins can manage attachments" ON public.product_attachments FOR ALL USING (public.is_admin());

-- Product chapters - public read
CREATE POLICY "Anyone can view chapters" ON public.product_chapters FOR SELECT USING (true);
CREATE POLICY "Admins can manage chapters" ON public.product_chapters FOR ALL USING (public.is_admin());

-- Product specs - public read
CREATE POLICY "Anyone can view specs" ON public.product_specs FOR SELECT USING (true);
CREATE POLICY "Admins can manage specs" ON public.product_specs FOR ALL USING (public.is_admin());

-- Consultants
CREATE POLICY "Anyone can view active consultants" ON public.consultants FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage consultants" ON public.consultants FOR ALL USING (public.is_admin());

-- Appointment topics
CREATE POLICY "Anyone can view active topics" ON public.appointment_topics FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage topics" ON public.appointment_topics FOR ALL USING (public.is_admin());

-- Appointment availability
CREATE POLICY "Anyone can view availability" ON public.appointment_availability FOR SELECT USING (true);
CREATE POLICY "Admins can manage availability" ON public.appointment_availability FOR ALL USING (public.is_admin());

-- Appointments
CREATE POLICY "Users can view own appointments" ON public.appointments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users can create appointments" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own appointments" ON public.appointments FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins can delete appointments" ON public.appointments FOR DELETE USING (public.is_admin());

-- Shipping methods
CREATE POLICY "Anyone can view active shipping" ON public.shipping_methods FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage shipping" ON public.shipping_methods FOR ALL USING (public.is_admin());

-- Orders
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users can create orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own orders" ON public.orders FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins can delete orders" ON public.orders FOR DELETE USING (public.is_admin());

-- Order items
CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT USING (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin())));
CREATE POLICY "Users can insert order items" ON public.order_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid()));
CREATE POLICY "Admins can manage order items" ON public.order_items FOR ALL USING (public.is_admin());

-- Cart items
CREATE POLICY "Users can manage own cart" ON public.cart_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Homepage sections
CREATE POLICY "Anyone can view active sections" ON public.homepage_sections FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage sections" ON public.homepage_sections FOR ALL USING (public.is_admin());

-- Banners
CREATE POLICY "Anyone can view active banners" ON public.banners FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage banners" ON public.banners FOR ALL USING (public.is_admin());

-- Trust badges
CREATE POLICY "Anyone can view active badges" ON public.trust_badges FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage badges" ON public.trust_badges FOR ALL USING (public.is_admin());

-- Site settings
CREATE POLICY "Anyone can view settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage settings" ON public.site_settings FOR ALL USING (public.is_admin());

-- Custom codes
CREATE POLICY "Anyone can view active codes" ON public.custom_codes FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admins can manage custom codes" ON public.custom_codes FOR ALL USING (public.is_admin());

-- Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('products', 'products', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('site-assets', 'site-assets', true) ON CONFLICT DO NOTHING;

CREATE POLICY "Anyone can view product files" ON storage.objects FOR SELECT USING (bucket_id = 'products');
CREATE POLICY "Admins can upload product files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'products' AND public.is_admin());
CREATE POLICY "Admins can update product files" ON storage.objects FOR UPDATE USING (bucket_id = 'products' AND public.is_admin());
CREATE POLICY "Admins can delete product files" ON storage.objects FOR DELETE USING (bucket_id = 'products' AND public.is_admin());

CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload avatar" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update avatar" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view site assets" ON storage.objects FOR SELECT USING (bucket_id = 'site-assets');
CREATE POLICY "Admins can manage site assets" ON storage.objects FOR ALL USING (bucket_id = 'site-assets' AND public.is_admin());
