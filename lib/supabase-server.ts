import { createServerClient as createServerClientSSR } from "@supabase/ssr";
import { cookies } from "next/headers";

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

export async function createServerClient() {
  const cookieStore = await cookies();
  return createServerClientSSR(getSupabaseUrl(), getSupabaseKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server component — cookies can't be set here
        }
      },
    },
  });
}
