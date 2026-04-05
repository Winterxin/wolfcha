import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const isSupabaseAdminConfigured = Boolean(supabaseUrl && serviceRoleKey);

function createMissingAdminError() {
  return new Error(
    "Missing SUPABASE_SERVICE_ROLE_KEY. Get it from Supabase Dashboard > Settings > API > service_role key"
  );
}

function createMockAdminQueryBuilder() {
  const error = createMissingAdminError();
  const finalResult = Promise.resolve({ data: null, error });
  const builder = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    delete: () => builder,
    eq: () => builder,
    maybeSingle: () => finalResult,
    single: () => finalResult,
    then: finalResult.then.bind(finalResult),
    catch: finalResult.catch.bind(finalResult),
    finally: finalResult.finally.bind(finalResult),
  };
  return builder;
}

function createMockSupabaseAdminClient() {
  const noUser = { data: { user: null }, error: createMissingAdminError() };
  return {
    auth: {
      getUser: async () => noUser,
      admin: {
        createUser: async () => ({ data: null, error: createMissingAdminError() }),
        listUsers: async () => ({ data: { users: [] }, error: createMissingAdminError() }),
        updateUserById: async () => ({ data: null, error: createMissingAdminError() }),
        generateLink: async () => ({ data: null, error: createMissingAdminError() }),
      },
    },
    from: () => createMockAdminQueryBuilder(),
  };
}

// Admin client for server-side operations (bypasses RLS)
// Will throw at runtime if env vars are missing when actually used
export const supabaseAdmin = isSupabaseAdminConfigured
  ? createClient<Database>(supabaseUrl, serviceRoleKey)
  : (createMockSupabaseAdminClient() as unknown as ReturnType<typeof createClient<Database>>);

export function ensureAdminClient() {
  if (!isSupabaseAdminConfigured) {
    throw createMissingAdminError();
  }
}
