import { Outlet } from 'react-router-dom';
import { NavLink } from '@/components/NavLink';
import { FolderKanban, FileText, Phone, Users, LogOut, CalendarDays, Settings } from 'lucide-react';
import { useTheme } from 'next-themes';
import logoWhite from '@/assets/logo-white.svg';
import logoDark from '@/assets/logo-dark.svg';
import ClientOnboarding from '@/components/ClientOnboarding';
import { useAuth } from '@/components/AuthProvider';
import PortalSwitcher from '@/components/PortalSwitcher';

const navItems = [
  { title: 'Obras', url: '/client/projects', icon: FolderKanban },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays },
  { title: 'Documentos', url: '/client/documents', icon: FileText },
  { title: 'Técnicos', url: '/client/team', icon: Users },
  { title: 'Chamadas', url: '/client/calls', icon: Phone },
];

export default function ClientLayout() {
  const { resolvedTheme } = useTheme();
  const { signOut, profile } = useAuth();
  const logo = resolvedTheme === 'dark' ? logoWhite : logoDark;

  const initials = profile?.full_name
    ? profile.full_name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-[280px] flex-shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="flex items-center py-5 px-6 border-b border-sidebar-border">
          <img src={logoWhite} alt="Logo" className="h-12 flex-shrink-0" />
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.title}
              to={item.url}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-[3px] border-primary -ml-px"
            >
              <item.icon className="h-[18px] w-[18px]" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <NavLink
            to="/client/profile"
            className="flex items-center gap-3 px-6 py-4 hover:bg-sidebar-accent/60 transition-colors duration-150"
          >
            <div className="h-10 w-10 rounded-lg bg-sidebar-accent flex items-center justify-center flex-shrink-0">
              <span className="font-mono-data text-sm font-semibold text-sidebar-accent-foreground">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-sidebar-accent-foreground truncate">{profile?.full_name || 'Usuário'}</p>
              <p className="text-xs text-sidebar-foreground/70 truncate">{profile?.title || ''}</p>
            </div>
          </NavLink>
        <div className="px-4 py-3 border-t border-sidebar-border space-y-1">
            <PortalSwitcher />
            <NavLink
              to="/client/settings"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
            >
              <Settings className="h-[18px] w-[18px]" />
              <span>Configurações</span>
            </NavLink>
            <button
              onClick={async () => {
                await signOut();
                window.location.href = '/login';
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
            >
              <LogOut className="h-[18px] w-[18px]" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border px-8 py-3 bg-card">
          <span className="text-sm uppercase tracking-wider text-muted-foreground">Portal do Cliente</span>

        </header>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
      <ClientOnboarding />
    </div>
  );
}
