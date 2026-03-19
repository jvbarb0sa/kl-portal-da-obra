import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

type PortalRole = 'client' | 'internal';

export interface Profile {
  id: string;
  full_name: string;
  title: string;
  phone: string;
  avatar_url: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  portalRoles: PortalRole[];
  activePortal: PortalRole | null;
  setActivePortal: (role: PortalRole) => void;
  loading: boolean;
  signOut: () => Promise<void>;
  /** @deprecated use activePortal */
  portalRole: PortalRole | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  refreshProfile: async () => {},
  portalRoles: [],
  activePortal: null,
  setActivePortal: () => {},
  loading: true,
  signOut: async () => {},
  portalRole: null,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [portalRoles, setPortalRoles] = useState<PortalRole[]>([]);
  const [activePortal, setActivePortalState] = useState<PortalRole | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [rolesLoaded, setRolesLoaded] = useState(false);

  const loading = !sessionReady || (!rolesLoaded && !!user);

  const setActivePortal = (role: PortalRole) => {
    setActivePortalState(role);
    sessionStorage.setItem('active-portal', role);
  };

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    setProfile(data as Profile | null);
  }, [user]);

  // 1) Auth listener — synchronous only, no await
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        if (!session?.user) {
          setPortalRoles([]);
          setProfile(null);
          setActivePortalState(null);
          setRolesLoaded(false);
          sessionStorage.removeItem('active-portal');
        }
        setSessionReady(true);
      }
    );

    // Bootstrap from existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setSessionReady(true);
    });

    const timeout = setTimeout(() => setSessionReady(true), 5000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  // 2) Fetch roles + profile whenever user changes
  useEffect(() => {
    if (!user?.id) {
      setRolesLoaded(true);
      return;
    }

    let cancelled = false;
    setRolesLoaded(false);

    async function load() {
      const [{ data: roleData }, { data: profileData }] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', user!.id),
        supabase.from('profiles').select('*').eq('id', user!.id).maybeSingle(),
      ]);

      if (cancelled) return;

      const roles = (roleData ?? []).map((r) => r.role as PortalRole);
      setPortalRoles(roles);
      setProfile(profileData as Profile | null);

      // Resolve active portal
      const saved = sessionStorage.getItem('active-portal') as PortalRole | null;
      const active = saved && roles.includes(saved) ? saved : roles[0] ?? null;
      setActivePortalState(active);
      setRolesLoaded(true);
    }

    load();
    return () => { cancelled = true; };
  }, [user?.id]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      refreshProfile,
      portalRoles,
      activePortal,
      setActivePortal,
      loading,
      signOut,
      portalRole: activePortal,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
