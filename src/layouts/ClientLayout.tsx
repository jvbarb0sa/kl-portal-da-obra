import { Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import { NavLink } from '@/components/NavLink';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { GlobalSearch } from '@/components/GlobalSearch';
import { UserAvatar } from '@/components/UserAvatar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileHeader } from '@/components/MobileHeader';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import { FolderKanban, FileText, Phone, Users, LogOut, CalendarDays, Settings, Home } from 'lucide-react';
import logoWhite from '@/assets/logo-white.svg';
import ClientOnboarding from '@/components/ClientOnboarding';
import ClientTour from '@/components/ClientTour';
import { useAuth } from '@/components/AuthProvider';
import PortalSwitcher from '@/components/PortalSwitcher';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
  { title: 'Início', url: '/client/dashboard', icon: Home, tourId: 'nav-dashboard' },
  { title: 'Minhas Obras', url: '/client/projects', icon: FolderKanban, tourId: 'nav-projects' },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays, tourId: 'nav-timeline' },
  { title: 'Documentos', url: '/client/documents', icon: FileText, tourId: 'nav-documents' },
  { title: 'Técnicos', url: '/client/team', icon: Users, tourId: 'nav-team' },
  { title: 'Chamadas', url: '/client/calls', icon: Phone, tourId: 'nav-calls' },
];

function ClientSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut, profile } = useAuth();
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border hidden md:flex">
      {/* Logo */}
      <div className="flex items-center px-[18px] py-5 pb-4 shrink-0">
        <img src={logoWhite} alt="Logo" className={collapsed ? "h-8" : "h-14"} />
      </div>
      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.12)' }} />

      <SidebarContent className="pt-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[9px] font-extrabold uppercase tracking-[0.1em] px-5 pt-3.5 pb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Meu Portal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + '/');
                return (
                    <SidebarMenuItem key={item.title} className="mx-2 my-[1px]" {...(item.tourId ? { 'data-tour': item.tourId } : {})}>
                     <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className="relative flex items-center gap-[9px] px-3 py-1.5 rounded-lg text-[13px] font-medium hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)] overflow-hidden"
                        activeClassName=""
                        style={{
                          color: isActive ? '#ffffff' : 'rgba(255,255,255,0.7)',
                          background: isActive ? 'linear-gradient(90deg, rgba(232,71,42,0.14) 0%, rgba(232,71,42,0.04) 60%, transparent 100%)' : 'transparent',
                          fontWeight: isActive ? 600 : 500,
                          letterSpacing: isActive ? '0.01em' : 'normal',
                          transition: 'all 200ms ease',
                        }}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-sm"
                            style={{
                              width: '3.5px',
                              height: '60%',
                              backgroundColor: '#e8472a',
                              boxShadow: '0 0 8px rgba(232,71,42,0.5), 0 0 20px rgba(232,71,42,0.15)',
                            }}
                          />
                        )}
                        <item.icon className="h-[18px] w-[18px] shrink-0" style={{ filter: isActive ? 'drop-shadow(0 0 3px rgba(255,255,255,0.25))' : 'none', transition: 'filter 200ms ease' }} />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <div className="mt-auto">
        <Link
          to="/client/profile"
          className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-sidebar-accent/40 ${collapsed ? 'justify-center px-2' : ''}`}
          style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}
        >
          <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-[34px] w-[34px]" initialsClassName="text-[11px]" />
          {!collapsed && (
            <div className="min-w-0 text-left">
              <p className="text-[13px] font-semibold text-white truncate">{profile?.full_name || 'Usuário'}</p>
              <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>{profile?.title || ''}</p>
            </div>
          )}
        </Link>

        {/* Actions */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <div className={`px-3 pt-[24px] space-y-1 ${collapsed ? 'px-2' : ''}`}>
            <SidebarMenu>
              <PortalSwitcher collapsed={collapsed} />
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink
                    to="/client/settings"
                    className="flex items-center gap-[9px] px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
                    activeClassName=""
                    style={{ color: 'rgba(255,255,255,0.7)' }}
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
                    className="w-full flex items-center gap-[9px] px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
                    style={{ color: 'rgba(255,255,255,0.7)' }}
                  >
                    <LogOut className="h-[18px] w-[18px]" />
                    {!collapsed && <span>Sair</span>}
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </div>

          {/* Dev credit */}
          {!collapsed && (
            <div className="px-5 pt-8 pb-8">
              <p className="text-[9px] leading-tight" style={{ color: 'rgba(255,255,255,0.25)' }}>
                Desenvolvido por
              </p>
              <p className="text-[10px] font-semibold leading-tight mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                FCS-STUDIO
              </p>
            </div>
          )}
        </div>
      </div>
    </Sidebar>
  );
}

export default function ClientLayout() {
  const { profile } = useAuth();
  const location = useLocation();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <ClientSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <MobileHeader>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex-1" />
              <div className="flex items-center gap-2">
                <GlobalSearch basePath="/client" />
                <NotificationDropdown basePath="/client" />
              </div>
            </div>
          </MobileHeader>

          <header className="hidden md:flex h-[52px] border-b border-border bg-card shrink-0 items-center justify-between px-7 gap-4"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
          >
            <div className="flex items-center gap-3">
              <Breadcrumbs />
            </div>
            <div className="flex items-center gap-3">
              <div data-tour="header-search">
                <GlobalSearch basePath="/client" />
              </div>
              <div data-tour="header-notifications">
                <NotificationDropdown basePath="/client" />
              </div>
              <Link to="/client/profile" data-tour="header-profile">
                <UserAvatar
                  avatarUrl={profile?.avatar_url}
                  name={profile?.full_name}
                  className="h-9 w-9 rounded-full cursor-pointer"
                  initialsClassName="text-[11px]"
                />
              </Link>
            </div>
          </header>

          <main className="flex-1 overflow-auto pb-20 md:pb-0">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <MobileBottomNav portal="client" />
      <ClientOnboarding />
      <ClientTour />
    </SidebarProvider>
  );
}
