import { createClient, SupabaseClient, User as SupabaseAuthUser } from '@supabase/supabase-js';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
// Otomatis bersihkan jika ada /rest/v1 atau garis miring di ujung URL
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey.length > 20
);

// Graceful fallback to avoid app crash if Supabase credentials are not yet entered by user
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : (createClient(
      'https://placeholder-project.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder',
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    ) as SupabaseClient);

export interface SupabaseUserProfile {
  id: string;
  nama: string;
  email: string;
  role: 'PEMILIK' | 'ADMIN' | 'PENGHUNI';
  no_hp: string;
  kamar_nomor?: string;
  avatar_url?: string;
  created_at?: string;
}

/**
 * Register a new user with email and password via Supabase Auth
 */
export async function registerWithEmail(
  email: string,
  password: string,
  profile: {
    nama: string;
    no_hp: string;
    role: 'PEMILIK' | 'ADMIN' | 'PENGHUNI';
    kamar_nomor?: string;
  }
) {
  if (!isSupabaseConfigured) {
    return {
      success: true,
      user: {
        id: `usr_${Date.now()}`,
        email,
        ...profile,
      },
      isOffline: true,
    };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nama: profile.nama,
          no_hp: profile.no_hp,
          role: profile.role,
          kamar_nomor: profile.kamar_nomor || null,
        },
      },
    });

    if (error) {
      if (error.message?.toLowerCase().includes('confirmation email')) {
        return {
          success: false,
          error:
            'Server Supabase gagal mengirim email verifikasi. Buka Supabase Dashboard > Authentication > Providers > Email, lalu matikan (uncheck) "Confirm email" agar pendaftaran akun langsung aktif tanpa menunggu verifikasi email.',
        };
      }
      return { success: false, error: error.message };
    }

    if (data.user) {
      // Upsert profile into public.profiles table if exists
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          email: data.user.email,
          nama: profile.nama,
          no_hp: profile.no_hp,
          role: profile.role,
          kamar_nomor: profile.kamar_nomor || null,
          updated_at: new Date().toISOString(),
        });
      } catch (profileErr) {
        console.warn('Profile table insert warning:', profileErr);
      }
    }

    return {
      success: true,
      user: data.user,
      session: data.session,
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Terjadi kesalahan saat mendaftar akun.' };
  }
}

/**
 * Login user with email and password via Supabase Auth
 */
export async function loginWithEmail(email: string, password: string) {
  if (!isSupabaseConfigured) {
    return {
      success: false,
      error: 'Supabase URL dan Anon Key belum dikonfigurasi di file .env. Masukkan kredensial Supabase Anda terlebih dahulu.',
      isNotConfigured: true,
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Fetch user profile from public.profiles table if available
    let profileData: SupabaseUserProfile | null = null;
    if (data.user) {
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (prof) {
        profileData = prof as SupabaseUserProfile;
      }
    }

    return {
      success: true,
      user: data.user,
      profile: profileData,
      session: data.session,
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Terjadi kesalahan saat masuk ke akun.' };
  }
}

/**
 * Sign out current user
 */
export async function signOutSupabase() {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Sign out error:', err);
  }
}

/**
 * Fetch all registered user profiles from Supabase (for Admin)
 */
export async function getAllProfiles(): Promise<{
  success: boolean;
  data: SupabaseUserProfile[];
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return { success: true, data: [] };
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, data: [], error: error.message };
    }

    return { success: true, data: (data as SupabaseUserProfile[]) || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message || 'Gagal memuat profil pengguna.' };
  }
}
