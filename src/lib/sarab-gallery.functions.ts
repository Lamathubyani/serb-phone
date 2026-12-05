import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface SarabPhotoItem {
  id: string;
  album_name: string;
  title: string;
  caption: string;
  location: string;
  url: string;
  storage_path: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
  is_cover: boolean;
  taken_at: string;
  created_at: string;
}

export const listSarabPhotos = createServerFn({ method: "GET" }).handler(
  async (): Promise<SarabPhotoItem[]> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return [];

    const supabasePublic = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { data: rows, error } = await supabasePublic
      .from("sarab_photos")
      .select(
        "id, album_name, title, caption, location, image_url, storage_path, width, height, sort_order, is_cover, taken_at, created_at"
      )
      .order("sort_order", { ascending: true })
      .order("taken_at", { ascending: false })
      .limit(100);

    if (error || !rows) return [];

    const storagePaths = rows
      .map((r) => r.storage_path)
      .filter((p): p is string => Boolean(p));

    const signedMap = new Map<string, string>();
    if (storagePaths.length > 0) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: signed } = await supabaseAdmin.storage
        .from("sarab-gallery")
        .createSignedUrls(storagePaths, 3600);

      if (signed) {
        for (const entry of signed) {
          if (entry.path && entry.signedUrl) {
            // Rewrite internal SUPABASE_URL origin to browser-reachable VITE_SUPABASE_URL if needed
            const publicBase = process.env["VITE_SUPABASE_URL"] ?? url;
            const normalized = entry.signedUrl.startsWith(url)
              ? publicBase + entry.signedUrl.slice(url.length)
              : entry.signedUrl;
            signedMap.set(entry.path, normalized);
          }
        }
      }
    }

    return rows
      .map((r) => {
        const resolvedUrl = r.storage_path
          ? signedMap.get(r.storage_path) ?? r.image_url ?? ""
          : r.image_url ?? "";
        return {
          id: r.id,
          album_name: r.album_name,
          title: r.title,
          caption: r.caption,
          location: r.location,
          url: resolvedUrl,
          storage_path: r.storage_path,
          width: r.width,
          height: r.height,
          sort_order: r.sort_order,
          is_cover: r.is_cover,
          taken_at: r.taken_at,
          created_at: r.created_at,
        };
      })
      .filter((item) => item.url.length > 0);
  }
);

export const getGalleryAdminStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ isAdmin: boolean; email: string | null }> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
    return { isAdmin: Boolean(isAdmin), email };
  });