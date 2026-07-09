import { supabase } from '@/db/supabase';
import type {
  Product, Category, Consultant, AppointmentTopic, AppointmentAvailability,
  Appointment, Order, OrderItem, ShippingMethod, Banner, HomepageSection,
  TrustBadge, CustomCode, Profile
} from '@/types/types';

// ─── Products ─────────────────────────────────────────────────────────────────
export const getProducts = async (filters?: {
  type?: string; category_id?: string; featured?: boolean;
  special_offer?: boolean; search?: string; limit?: number; offset?: number;
}) => {
  let q = supabase
    .from('products')
    .select('*, categories(*)', { count: 'exact' })
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (filters?.type) q = q.eq('product_type', filters.type);
  if (filters?.category_id) q = q.eq('category_id', filters.category_id);
  if (filters?.featured) q = q.eq('is_featured', true);
  if (filters?.special_offer) q = q.eq('is_special_offer', true);
  if (filters?.search) q = q.ilike('title', `%${filters.search}%`);
  q = q.range(filters?.offset ?? 0, (filters?.offset ?? 0) + (filters?.limit ?? 12) - 1);
  const { data, error, count } = await q;
  return { data: Array.isArray(data) ? data as Product[] : [], error, count: count ?? 0 };
};

export const getProductBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(*), product_chapters(*), product_attachments(*), product_specs(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  return { data: data as Product | null, error };
};

export const getProductById = async (id: string) => {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(*), product_chapters(*), product_attachments(*), product_specs(*)')
    .eq('id', id)
    .maybeSingle();
  return { data: data as Product | null, error };
};

export const getFeaturedProducts = async (limit = 8) => {
  const { data } = await supabase
    .from('products')
    .select('*, categories(*)')
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  return Array.isArray(data) ? data as Product[] : [];
};

export const getSpecialOffers = async (limit = 6) => {
  const { data } = await supabase
    .from('products')
    .select('*, categories(*)')
    .eq('is_active', true)
    .eq('is_special_offer', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  return Array.isArray(data) ? data as Product[] : [];
};

// Admin product management
export const createProduct = async (product: Partial<Product>) => {
  const { data, error } = await supabase.from('products').insert(product).select().maybeSingle();
  return { data, error };
};

export const updateProduct = async (id: string, product: Partial<Product>) => {
  const { data, error } = await supabase.from('products').update(product).eq('id', id).select().maybeSingle();
  return { data, error };
};

export const deleteProduct = async (id: string) => {
  const { error } = await supabase.from('products').delete().eq('id', id);
  return { error };
};

export const getAllProductsAdmin = async (limit = 50, offset = 0) => {
  const { data, count } = await supabase
    .from('products')
    .select('*, categories(*)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  return { data: Array.isArray(data) ? data as Product[] : [], count: count ?? 0 };
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const getCategories = async () => {
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as Category[] : [];
};

export const getAllCategoriesAdmin = async () => {
  const { data } = await supabase.from('categories').select('*').order('sort_order');
  return Array.isArray(data) ? data as Category[] : [];
};

export const createCategory = async (cat: Partial<Category>) => {
  return supabase.from('categories').insert(cat).select().maybeSingle();
};

export const updateCategory = async (id: string, cat: Partial<Category>) => {
  return supabase.from('categories').update(cat).eq('id', id).select().maybeSingle();
};

export const deleteCategory = async (id: string) => {
  return supabase.from('categories').delete().eq('id', id);
};

// ─── Banners ──────────────────────────────────────────────────────────────────
export const getBanners = async () => {
  const { data } = await supabase
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as Banner[] : [];
};

export const getAllBannersAdmin = async () => {
  const { data } = await supabase.from('banners').select('*').order('sort_order');
  return Array.isArray(data) ? data as Banner[] : [];
};

export const upsertBanner = async (banner: Partial<Banner> & { id?: string }) => {
  if (banner.id) return supabase.from('banners').update(banner).eq('id', banner.id).select().maybeSingle();
  return supabase.from('banners').insert(banner).select().maybeSingle();
};

export const deleteBanner = async (id: string) => {
  return supabase.from('banners').delete().eq('id', id);
};

// ─── Homepage Sections ────────────────────────────────────────────────────────
export const getHomepageSections = async () => {
  const { data } = await supabase
    .from('homepage_sections')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as HomepageSection[] : [];
};

export const getAllSectionsAdmin = async () => {
  const { data } = await supabase.from('homepage_sections').select('*').order('sort_order');
  return Array.isArray(data) ? data as HomepageSection[] : [];
};

export const upsertSection = async (section: Partial<HomepageSection> & { id?: string }) => {
  if (section.id) return supabase.from('homepage_sections').update(section).eq('id', section.id).select().maybeSingle();
  return supabase.from('homepage_sections').insert(section).select().maybeSingle();
};

export const deleteSection = async (id: string) => {
  return supabase.from('homepage_sections').delete().eq('id', id);
};

// ─── Trust Badges ─────────────────────────────────────────────────────────────
export const getTrustBadges = async () => {
  const { data } = await supabase
    .from('trust_badges')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as TrustBadge[] : [];
};

export const getAllBadgesAdmin = async () => {
  const { data } = await supabase.from('trust_badges').select('*').order('sort_order');
  return Array.isArray(data) ? data as TrustBadge[] : [];
};

export const upsertBadge = async (badge: Partial<TrustBadge> & { id?: string }) => {
  if (badge.id) return supabase.from('trust_badges').update(badge).eq('id', badge.id).select().maybeSingle();
  return supabase.from('trust_badges').insert(badge).select().maybeSingle();
};

export const deleteBadge = async (id: string) => {
  return supabase.from('trust_badges').delete().eq('id', id);
};

// ─── Site Settings ────────────────────────────────────────────────────────────
export const getSiteSettings = async () => {
  const { data } = await supabase.from('site_settings').select('key, value').limit(100);
  const map: Record<string, string> = {};
  if (data) data.forEach(row => { map[row.key] = row.value ?? ''; });
  return map;
};

export const updateSiteSetting = async (key: string, value: string) => {
  return supabase.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() });
};

export const updateMultipleSettings = async (settings: Record<string, string>) => {
  const rows = Object.entries(settings).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
  return supabase.from('site_settings').upsert(rows);
};

// ─── Custom Code ──────────────────────────────────────────────────────────────
export const getCustomCodes = async () => {
  const { data } = await supabase.from('custom_codes').select('*').order('created_at');
  return Array.isArray(data) ? data as CustomCode[] : [];
};

export const upsertCustomCode = async (code: Partial<CustomCode> & { id?: string }) => {
  if (code.id) return supabase.from('custom_codes').update(code).eq('id', code.id).select().maybeSingle();
  return supabase.from('custom_codes').insert(code).select().maybeSingle();
};

export const deleteCustomCode = async (id: string) => {
  return supabase.from('custom_codes').delete().eq('id', id);
};

// ─── Consultants ──────────────────────────────────────────────────────────────
export const getConsultants = async () => {
  const { data } = await supabase
    .from('consultants')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as Consultant[] : [];
};

export const getAllConsultantsAdmin = async () => {
  const { data } = await supabase.from('consultants').select('*').order('sort_order');
  return Array.isArray(data) ? data as Consultant[] : [];
};

export const upsertConsultant = async (c: Partial<Consultant> & { id?: string }) => {
  if (c.id) return supabase.from('consultants').update(c).eq('id', c.id).select().maybeSingle();
  return supabase.from('consultants').insert(c).select().maybeSingle();
};

export const deleteConsultant = async (id: string) => {
  return supabase.from('consultants').delete().eq('id', id);
};

// ─── Appointment Topics ───────────────────────────────────────────────────────
export const getAppointmentTopics = async () => {
  const { data } = await supabase
    .from('appointment_topics')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as AppointmentTopic[] : [];
};

export const getAllTopicsAdmin = async () => {
  const { data } = await supabase.from('appointment_topics').select('*').order('sort_order');
  return Array.isArray(data) ? data as AppointmentTopic[] : [];
};

export const upsertTopic = async (t: Partial<AppointmentTopic> & { id?: string }) => {
  if (t.id) return supabase.from('appointment_topics').update(t).eq('id', t.id).select().maybeSingle();
  return supabase.from('appointment_topics').insert(t).select().maybeSingle();
};

export const deleteTopic = async (id: string) => {
  return supabase.from('appointment_topics').delete().eq('id', id);
};

// ─── Appointment Availability ─────────────────────────────────────────────────
export const getConsultantAvailability = async (consultantId: string) => {
  const { data } = await supabase
    .from('appointment_availability')
    .select('*')
    .eq('consultant_id', consultantId)
    .eq('is_active', true);
  return Array.isArray(data) ? data as AppointmentAvailability[] : [];
};

// ─── Appointments ─────────────────────────────────────────────────────────────
export const createAppointment = async (appt: Partial<Appointment>) => {
  const { data, error } = await supabase.from('appointments').insert(appt).select().maybeSingle();
  return { data, error };
};

export const getUserAppointments = async (userId: string) => {
  const { data } = await supabase
    .from('appointments')
    .select('*, consultants(*), appointment_topics(*)')
    .eq('user_id', userId)
    .order('appointment_date', { ascending: false })
    .limit(50);
  return Array.isArray(data) ? data as Appointment[] : [];
};

export const getAllAppointmentsAdmin = async (limit = 50, offset = 0) => {
  const { data, count } = await supabase
    .from('appointments')
    .select('*, consultants(*), appointment_topics(*)', { count: 'exact' })
    .order('appointment_date', { ascending: false })
    .range(offset, offset + limit - 1);
  return { data: Array.isArray(data) ? data as Appointment[] : [], count: count ?? 0 };
};

export const updateAppointmentStatus = async (id: string, status: Appointment['status']) => {
  return supabase.from('appointments').update({ status }).eq('id', id);
};

// ─── Shipping Methods ─────────────────────────────────────────────────────────
export const getShippingMethods = async () => {
  const { data } = await supabase
    .from('shipping_methods')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return Array.isArray(data) ? data as ShippingMethod[] : [];
};

export const upsertShippingMethod = async (sm: Partial<ShippingMethod> & { id?: string }) => {
  if (sm.id) return supabase.from('shipping_methods').update(sm).eq('id', sm.id).select().maybeSingle();
  return supabase.from('shipping_methods').insert(sm).select().maybeSingle();
};

export const deleteShippingMethod = async (id: string) => {
  return supabase.from('shipping_methods').delete().eq('id', id);
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const createOrder = async (order: Partial<Order>, items: Partial<OrderItem>[]) => {
  const { data: orderData, error: orderErr } = await supabase
    .from('orders')
    .insert({ ...order, order_number: '' })
    .select()
    .maybeSingle();
  if (orderErr || !orderData) return { data: null, error: orderErr };
  const itemRows = items.map(i => ({ ...i, order_id: (orderData as Order).id }));
  await supabase.from('order_items').insert(itemRows);
  return { data: orderData as Order, error: null };
};

export const getUserOrders = async (userId: string) => {
  const { data } = await supabase
    .from('orders')
    .select('*, order_items(*, products(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  return Array.isArray(data) ? data as Order[] : [];
};

export const getAllOrdersAdmin = async (limit = 50, offset = 0) => {
  const { data, count } = await supabase
    .from('orders')
    .select('*, order_items(*, products(*))', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  return { data: Array.isArray(data) ? data as Order[] : [], count: count ?? 0 };
};

export const updateOrderStatus = async (id: string, status: Order['status']) => {
  return supabase.from('orders').update({ status }).eq('id', id);
};

// ─── Profiles (admin) ─────────────────────────────────────────────────────────
export const getAllProfilesAdmin = async (limit = 50, offset = 0) => {
  const { data, count } = await supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  return { data: Array.isArray(data) ? data as Profile[] : [], count: count ?? 0 };
};

export const updateProfile = async (id: string, updates: Partial<Profile>) => {
  return supabase.from('profiles').update(updates).eq('id', id);
};

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export const getDashboardStats = async () => {
  const [orders, users, products, appointments] = await Promise.all([
    supabase.from('orders').select('id, total_amount, status, created_at').limit(200),
    supabase.from('profiles').select('id, created_at', { count: 'exact' }),
    supabase.from('products').select('id', { count: 'exact' }).eq('is_active', true),
    supabase.from('appointments').select('id, status', { count: 'exact' }),
  ]);
  const totalRevenue = (orders.data ?? [])
    .filter(o => o.status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + (o.total_amount ?? 0), 0);

  // Build monthly revenue for last 6 months
  const monthlyRevenue: Record<string, number> = {};
  (orders.data ?? []).forEach(o => {
    const month = o.created_at?.slice(0, 7);
    if (month) monthlyRevenue[month] = (monthlyRevenue[month] ?? 0) + (o.total_amount ?? 0);
  });

  return {
    totalOrders: orders.data?.length ?? 0,
    totalRevenue,
    totalUsers: users.count ?? 0,
    totalProducts: products.count ?? 0,
    totalAppointments: appointments.count ?? 0,
    pendingOrders: (orders.data ?? []).filter(o => o.status === 'pending').length,
    monthlyRevenue: Object.entries(monthlyRevenue)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, revenue]) => ({ month, revenue })),
  };
};
