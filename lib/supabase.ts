import { createBrowserClient as createBrowserClientSSR } from "@supabase/ssr";

function getSupabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url?.startsWith("http")) return url;
  return "https://placeholder.supabase.co";
}

function getSupabaseKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (key && !key.startsWith("your_")) return key;
  return "placeholder-anon-key";
}

export function createBrowserClient() {
  return createBrowserClientSSR(getSupabaseUrl(), getSupabaseKey());
}
