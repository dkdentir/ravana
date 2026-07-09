export interface Profile {
    id: string;
    full_name: string | null;
    phone: string | null;
    avatar_url: string | null;
    role: 'customer' | 'admin';
    created_at: string;
  }
  
  export interface Category {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    parent_id: string | null;
    sort_order: number;
    is_active: boolean;
    created_at: string;
  }
  
  export interface Product {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    price: number;
    original_price: number | null;
    product_type: 'physical' | 'article' | 'video';
    category_id: string | null;
    image_url: string | null;
    thumbnail_url: string | null;
    stock_quantity: number | null;
    is_active: boolean;
    is_featured: boolean;
    is_special_offer: boolean;
    page_count: number | null;
    duration_minutes: number | null;
    author: string | null;
    publisher: string | null;
    publish_year: number | null;
    weight_grams: number | null;
    dimensions: string | null;
    created_at: string;
    categories?: Category;
    product_chapters?: ProductChapter[];
    product_attachments?: ProductAttachment[];
    product_specs?: ProductSpec[];
  }
  
  export interface ProductAttachment {
    id: string;
    product_id: string;
    attachment_type: 'main_pdf' | 'preview_pdf' | 'video' | 'image';
    file_url: string;
    file_name: string | null;
    file_size_bytes: number | null;
    sort_order: number;
    created_at: string;
  }
  
  export interface ProductChapter {
    id: string;
    product_id: string;
    title: string;
    description: string | null;
    sort_order: number;
  }
  
  export interface ProductSpec {
    id: string;
    product_id: string;
    spec_key: string;
    spec_value: string;
    sort_order: number;
  }
  
  export interface Consultant {
    id: string;
    name: string;
    title: string | null;
    bio: string | null;
    avatar_url: string | null;
    specializations: string[] | null;
    is_active: boolean;
    sort_order: number;
    created_at: string;
  }
  
  export interface AppointmentTopic {
    id: string;
    title: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
  }
  
  export interface AppointmentAvailability {
    id: string;
    consultant_id: string;
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_active: boolean;
  }
  
  export interface Appointment {
    id: string;
    user_id: string;
    consultant_id: string;
    topic_id: string | null;
    appointment_date: string;
    start_time: string;
    end_time: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    notes: string | null;
    user_phone: string | null;
    created_at: string;
    consultants?: Consultant;
    appointment_topics?: AppointmentTopic;
  }
  
  export interface ShippingMethod {
    id: string;
    name: string;
    description: string | null;
    price: number;
    estimated_days: number | null;
    is_active: boolean;
    sort_order: number;
  }
  
  export interface Order {
    id: string;
    order_number: string;
    user_id: string;
    status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
    total_amount: number;
    shipping_amount: number;
    shipping_method_id: string | null;
    shipping_address: Record<string, string> | null;
    payment_method: string | null;
    payment_ref: string | null;
    zarinpal_authority: string | null;
    paid_at: string | null;
    notes: string | null;
    created_at: string;
    order_items?: OrderItem[];
    shipping_methods?: ShippingMethod;
  }
  
  export interface OrderItem {
    id: string;
    order_id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    created_at: string;
    products?: Product;
  }
  
  export interface CartItem {
    id: string;
    user_id: string;
    product_id: string;
    quantity: number;
    created_at: string;
    products?: Product;
  }
  
  export interface HomepageSection {
    id: string;
    section_type: 'banner' | 'featured_products' | 'categories' | 'special_offers' | 'consultants' | 'testimonials' | 'custom_html';
    title: string | null;
    subtitle: string | null;
    content: Record<string, unknown> | null;
    sort_order: number;
    is_active: boolean;
    created_at: string;
  }
  
  export interface Banner {
    id: string;
    title: string | null;
    subtitle: string | null;
    image_url: string;
    link_url: string | null;
    button_text: string | null;
    is_active: boolean;
    sort_order: number;
    created_at: string;
  }
  
  export interface TrustBadge {
    id: string;
    name: string;
    image_url: string | null;
    link_url: string | null;
    badge_code: string | null;
    is_active: boolean;
    sort_order: number;
  }
  
  export interface SiteSettings {
    [key: string]: string;
  }
  
  export interface CustomCode {
    id: string;
    page_target: string;
    code_type: 'css' | 'js' | 'html';
    code_content: string;
    is_active: boolean;
    description: string | null;
    created_at: string;
  }
  
  export interface CartState {
    items: CartItem[];
    total: number;
    count: number;
  }
  
  export type ProductType = 'physical' | 'article' | 'video';
  export type OrderStatus = Order['status'];
  export type AppointmentStatus = Appointment['status'];
  