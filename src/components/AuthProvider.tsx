import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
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

async function fetchRoles(userId: string): Promise<PortalRole[]> {
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);
  return (data ?? []).map((r) => r.role as PortalRole);
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  return data as Profile | null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [portalRoles, setPortalRoles] = useState<PortalRole[]>([]);
  const [activePortal, setActivePortalState] = useState<PortalRole | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  const setActivePortal = (role: PortalRole) => {
    setActivePortalState(role);
    sessionStorage.setItem('active-portal', role);
  };

  const resolveActivePortal = (roles: PortalRole[]): PortalRole | null => {
    if (roles.length === 0) return null;
    const saved = sessionStorage.getItem('active-portal') as PortalRole | null;
    if (saved && roles.includes(saved)) return saved;
    return roles[0];
  };

  const refreshProfile = useCallback(async () => {
    if (user) {
      const p = await fetchProfile(user.id);
      setProfile(p);
    }
  }, [user]);

  const handleUser = async (currentUser: User | null) => {
    setUser(currentUser);
    if (currentUser) {
      const [roles, prof] = await Promise.all([
        fetchRoles(currentUser.id),
        fetchProfile(currentUser.id),
      ]);
      setPortalRoles(roles);
      setProfile(prof);
      const active = resolveActivePortal(roles);
      setActivePortalState(active);
    } else {
      setPortalRoles([]);
      setProfile(null);
      setActivePortalState(null);
      sessionStorage.removeItem('active-portal');
    }
    setLoading(false);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        await handleUser(session?.user ?? null);
      }
    );

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (initialized.current) return;
      initialized.current = true;
      await handleUser(session?.user ?? null);
    });

    const timeout = setTimeout(() => {
      setLoading(false);
    }, 5000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setPortalRoles([]);
    setActivePortalState(null);
    sessionStorage.removeItem('active-portal');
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
