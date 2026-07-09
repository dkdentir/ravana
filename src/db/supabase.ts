
console.log("--- تست اتصال Supabase ---");
console.log("URL:", import.meta.env.VITE_SUPABASE_URL);
   console.log("KEY:", import.meta.env.VITE_SUPABASE_ANON_KEY ? "موجود است ✅" : "موجود نیست ❌");
   console.log("---------------------------");
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("--- DEBUG SUPABASE ---");
console.log("URL Check:", supabaseUrl);
console.log("Key Check (length):", supabaseAnonKey ? supabaseAnonKey.length : "MISSING");
console.log("----------------------");

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("❌ خطای بحرانی: مقادیر Supabase از فایل .env لود نشدند!");
}
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
