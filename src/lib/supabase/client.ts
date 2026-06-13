import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  // Using 'any' here to avoid strict Database type mismatches before schema is provisioned.
  // Once the Supabase schema is deployed, you can replace 'any' with the Database type from @/types/supabase
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
