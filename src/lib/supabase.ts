import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Support both standard anon key and publishable key naming
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function createMissingSupabaseError() {
  return new Error(
    "Supabase is not configured for this local environment. Auth, profile, and cloud persistence are disabled."
  );
}

function createMockQueryBuilder() {
  const error = createMissingSupabaseError();
  const finalResult = Promise.resolve({ data: null, error });
  const builder = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    delete: () => builder,
    eq: () => builder,
    neq: () => builder,
    order: () => builder,
    single: () => finalResult,
    maybeSingle: () => finalResult,
    then: finalResult.then.bind(finalResult),
    catch: finalResult.catch.bind(finalResult),
    finally: finalResult.finally.bind(finalResult),
  };
  return builder;
}

function createMockSupabaseClient() {
  const noSession = { data: { session: null }, error: null };
  const noUser = { data: { user: null }, error: null };
  return {
    auth: {
      getSession: async () => noSession,
      getUser: async () => noUser,
      onAuthStateChange: () => ({
        data: {
          subscription: {
            unsubscribe: () => {},
          },
        },
      }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async () => ({ data: { user: null, session: null }, error: createMissingSupabaseError() }),
      signUp: async () => ({ data: { user: null, session: null }, error: createMissingSupabaseError() }),
      signInWithOAuth: async () => ({ data: { provider: null, url: null }, error: createMissingSupabaseError() }),
      resetPasswordForEmail: async () => ({ data: {}, error: createMissingSupabaseError() }),
      updateUser: async () => ({ data: { user: null }, error: createMissingSupabaseError() }),
    },
    from: () => createMockQueryBuilder(),
  };
}

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!, supabaseAnonKey!)
  : (createMockSupabaseClient() as unknown as ReturnType<typeof createClient<Database>>);
