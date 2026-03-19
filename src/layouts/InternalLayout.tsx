import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import InternalOnboarding from '@/components/InternalOnboarding';
import { useAuth } from '@/components/AuthProvider';
import { NavLink } from '@/components/NavLink';
import {
  LayoutDashboard, FolderKanban, DollarSign, Users, GanttChart, Settings, LogOut, UserCog, Building2,
} from 'lucide-react';
import logoWhite from '@/assets/logo-white.svg';
import PortalSwitcher from '@/components/PortalSwitcher';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Dashboard', url: '/internal/dashboard', icon: LayoutDashboard },
  { title: 'Projetos', url: '/internal/projects', icon: FolderKanban },
  { title: 'Custos', url: '/internal/costs', icon: DollarSign },
  { title: 'Equipe', url: '/internal/team', icon: Users },
  { title: 'Timeline', url: '/internal/timeline', icon: GanttChart },
  { title: 'Usuários', url: '/internal/users', icon: UserCog },
  { title: 'Empresas', url: '/internal/clients', icon: Building2 },
];

function InternalSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const { signOut, profile } = useAuth();

  const initials = profile?.full_name
    ? profile.full_name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <div className="flex items-center py-5 px-6 border-b border-sidebar-border shrink-0">
        <img src={logoWhite} alt="Logo" className={collapsed ? "h-8" : "h-12"} />
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Operações</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="hover:bg-sidebar-accent/60"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-[3px] border-primary -ml-px"
                    >
                      <item.icon className="h-[18px] w-[18px] mr-2" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* User profile link */}
      <Link
        to="/internal/profile"
        className={`mt-auto flex items-center gap-3 px-4 py-4 w-full hover:bg-sidebar-accent/40 transition-colors rounded-md ${collapsed ? 'justify-center px-2' : ''}`}
      >
        <div className="h-10 w-10 rounded-lg bg-sidebar-accent flex items-center justify-center flex-shrink-0">
          <span className="font-mono-data text-sm font-semibold text-sidebar-accent-foreground">KL</span>
        </div>
        {!collapsed && (
          <div className="min-w-0 text-left">
            <p className="text-sm font-semibold text-sidebar-accent-foreground truncate">Karla Lima</p>
            <p className="text-xs text-sidebar-foreground/70 truncate"><p className="text-xs text-sidebar-foreground/70 truncate">Admin · KL Engenharia Elétrica LTDA</p></p>
          </div>
        )}
      </Link>

      {/* Divider + Actions */}
      <div className="border-t border-sidebar-border">
        <div className={`px-3 py-4 space-y-2 ${collapsed ? 'px-2' : ''}`}>
            <PortalSwitcher collapsed={collapsed} />
            <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink
                  to="/internal/settings"
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
                  activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
                >
                  <Settings className="h-[18px] w-[18px]" />
                  {!collapsed && <span>Configurações</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <button
                  onClick={async () => {
                    await signOut();
                    window.location.href = '/login';
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                  {!collapsed && <span>Sair</span>}
                </button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </div>
    </Sidebar>
  );
}

export default function InternalLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <InternalSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border bg-card shrink-0" />
          <main className="flex-1 overflow-auto relative">
            <Outlet />
            <div className="fixed bottom-3 right-4 z-10">
              <p className="text-[10px] text-muted-foreground/50">Desenvolvido por FCS-STUDIO</p>
            </div>
          </main>
        </div>
      </div>
      <InternalOnboarding />
    </SidebarProvider>
  );
}
