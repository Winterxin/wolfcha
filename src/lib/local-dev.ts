export const isLocalDevMode = process.env.NODE_ENV !== "production";

export function isLocalModeWithoutSupabase() {
  return isLocalDevMode && !process.env.NEXT_PUBLIC_SUPABASE_URL && !process.env.SUPABASE_SERVICE_ROLE_KEY;
}
