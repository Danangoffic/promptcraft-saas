import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export interface AdminProfile {
  role: string;
}

export interface RequireAdminResult {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: User;
  profile: AdminProfile;
}

export async function requireAdmin(): Promise<RequireAdminResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profileError) {
    console.error('[requireAdmin] failed to fetch profile', profileError);
    redirect('/unauthorized');
  }

  if (!profile) {
    console.error('[requireAdmin] profile not found');
    redirect('/unauthorized');
  }

  if (profile.role !== 'admin') {
    redirect('/unauthorized');
  }

  return {
    supabase,
    user,
    profile
  };
}
