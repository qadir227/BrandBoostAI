import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { DashboardShell } from './dashboard-shell';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let userFullName: string | null = null;
  let userEmail: string | null = null;
  let userAvatarUrl: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', user.id)
          .single();

        userFullName = data?.full_name ?? user.user_metadata?.full_name ?? null;
        userEmail = user.email ?? null;
        userAvatarUrl = data?.avatar_url ?? user.user_metadata?.avatar_url ?? null;
      }
    } catch {
      // Supabase unavailable — render shell without user data
    }
  }

  return (
    <DashboardShell
      userFullName={userFullName}
      userEmail={userEmail}
      userAvatarUrl={userAvatarUrl}
    >
      {children}
    </DashboardShell>
  );
}
