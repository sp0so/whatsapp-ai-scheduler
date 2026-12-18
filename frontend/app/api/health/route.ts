import { ok } from "@backend/core/api-response";
import { isSupabaseConfigured } from "@backend/supabase/client";

export async function GET() {
  return ok({
    status: "ok",
    storage: isSupabaseConfigured() ? "supabase" : "local_demo",
  });
}
