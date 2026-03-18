import { Outlet } from 'react-router-dom';
import { NavLink } from '@/components/NavLink';
import { FolderKanban, FileText, Phone, LogOut } from 'lucide-react';
import logoDark from '@/assets/logo-dark.svg';

const navItems = [
  { title: 'Obras', url: '/client/projects', icon: FolderKanban },
  { title: 'Documentos', url: '/client/documents', icon: FileText },
  { title: 'Chamadas', url: '/client/calls', icon: Phone },
];

export default function ClientLayout() {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-[240px] flex-shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="h-14 flex items-center px-5 border-b border-sidebar-border">
          <div className="h-8 w-8 rounded-md gradient-primary flex items-center justify-center shrink-0">
            <Building2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="ml-3 flex items-center">
            <span className="font-display text-sm font-semibold text-foreground tracking-tight">KL</span>
            <span className="mx-1.5 text-muted-foreground text-xs">|</span>
            <span className="font-display text-xs text-muted-foreground">Portal do Cliente</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.title}
              to={item.url}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
              activeClassName="bg-sidebar-accent text-foreground font-medium border-l-[3px] border-primary -ml-px"
            >
              <item.icon className="h-[18px] w-[18px]" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
              <span className="font-mono-data text-xs font-medium text-primary">RA</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Ricardo Almeida</p>
              <p className="text-xs text-muted-foreground truncate">Almeida Inc.</p>
            </div>
          </div>
          <NavLink
            to="/login"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Sair</span>
          </NavLink>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
