import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import InternalOnboarding from '@/components/InternalOnboarding';
import { useAuth } from '@/components/AuthProvider';
import { NavLink } from '@/components/NavLink';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { GlobalSearch } from '@/components/GlobalSearch';
import { UserAvatar } from '@/components/UserAvatar';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileHeader } from '@/components/MobileHeader';
import {
  LayoutDashboard, FolderKanban, DollarSign, Users, GanttChart, Settings, LogOut, UserCog, Building2, Menu, MessageCircle,
} from 'lucide-react';
import logoWhite from '@/assets/logo-white.svg';
import PortalSwitcher from '@/components/PortalSwitcher';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useChatUnreadCount } from '@/hooks/useChatUnreadCount';

const baseNavItems = [
  { title: 'Dashboard', url: '/internal/dashboard', icon: LayoutDashboard },
  { title: 'Projetos', url: '/internal/projects', icon: FolderKanban },
  { title: 'Custos', url: '/internal/costs', icon: DollarSign },
  { title: 'Equipe', url: '/internal/team', icon: Users },
  { title: 'Timeline', url: '/internal/timeline', icon: GanttChart },
  { title: 'Usuários', url: '/internal/users', icon: UserCog },
  { title: 'Empresas', url: '/internal/clients', icon: Building2 },
  { title: 'Chat', url: '/internal/chat', icon: MessageCircle, label: 'Em breve' },
];

function InternalSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut, profile } = useAuth();
  const chatUnread = useChatUnreadCount();

  const navItems = baseNavItems.map((item) => ({
    ...item,
    badge: (item as any).badgeKey === 'chat' ? chatUnread : undefined,
  }));

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border hidden md:flex">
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
                      <div className="relative">
                        <item.icon className="h-[18px] w-[18px] mr-2" />
                        {item.badge !== undefined && item.badge > 0 && collapsed && (
                          <span className="absolute -top-1.5 -right-0.5 bg-primary text-primary-foreground text-[8px] font-bold rounded-full h-3.5 min-w-[14px] px-0.5 flex items-center justify-center">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {!collapsed && (
                        <span className="flex-1 flex items-center justify-between">
                          {item.title}
                          {(item as any).label && (
                            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-muted text-muted-foreground ml-auto">
                              {(item as any).label}
                            </span>
                          )}
                          {item.badge !== undefined && item.badge > 0 && (
                            <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center ml-auto">
                              {item.badge}
                            </span>
                          )}
                        </span>
                      )}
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
        <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} />
        {!collapsed && (
          <div className="min-w-0 text-left">
            <p className="text-sm font-semibold text-sidebar-accent-foreground truncate">{profile?.full_name || 'Usuário'}</p>
            <p className="text-xs text-sidebar-foreground/70 truncate">{profile?.title || ''}</p>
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

function InternalMobileHeader() {
  return (
    <MobileHeader>
      <div className="flex items-center justify-between px-4 py-3">
        <Breadcrumbs />
        <div className="flex items-center gap-2">
          <GlobalSearch basePath="/internal" />
          <NotificationDropdown basePath="/internal" />
        </div>
      </div>
    </MobileHeader>
  );
}

function InternalDesktopHeader() {
  const { profile } = useAuth();

  return (
    <header className="hidden md:flex h-14 border-b border-border bg-card shrink-0 items-center justify-between px-4 gap-4">
      <div className="flex items-center gap-3">
        <Breadcrumbs />
      </div>
      <div className="flex items-center gap-3">
        <GlobalSearch basePath="/internal" />
        <NotificationDropdown basePath="/internal" />
        <Link to="/internal/profile">
          <UserAvatar
            avatarUrl={profile?.avatar_url}
            name={profile?.full_name}
            className="h-8 w-8 rounded-full"
            initialsClassName="text-[10px]"
          />
        </Link>
      </div>
    </header>
  );
}

export default function InternalLayout() {
  const location = useLocation();
  const isChat = location.pathname.startsWith('/internal/chat');

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <InternalSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <InternalMobileHeader />
          <InternalDesktopHeader />
          {isChat ? (
            <main className="flex-1 min-h-0 overflow-hidden">
              <Outlet />
            </main>
          ) : (
            <main className="flex-1 overflow-auto relative pb-20 md:pb-0">
              <AnimatePresence mode="wait">
                <PageTransition key={location.pathname}>
                  <Outlet />
                </PageTransition>
              </AnimatePresence>
              <p className="sticky bottom-0 text-right pr-4 py-2 pointer-events-none text-[10px] text-muted-foreground/50 select-none">Desenvolvido por FCS-STUDIO</p>
            </main>
          )}
        </div>
      </div>
      <MobileBottomNav portal="internal" />
      <InternalOnboarding />
    </SidebarProvider>
  );
}
