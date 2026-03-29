import { Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import { NavLink } from '@/components/NavLink';
import { GlobalSearch } from '@/components/GlobalSearch';
import { UserAvatar } from '@/components/UserAvatar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileHeader } from '@/components/MobileHeader';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import logoWhite from '@/assets/logo-white.svg';
import ClientOnboarding from '@/components/ClientOnboarding';
import ClientTour from '@/components/ClientTour';
import { useAuth } from '@/components/AuthProvider';
import PortalSwitcher from '@/components/PortalSwitcher';
import { useProjectStore, getStoreProjects } from '@/stores/projectStore';
import { usePendingApprovalsCount } from '@/hooks/usePendingApprovalsCount';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';
import { CalendarDays, FileText, Settings, Home, LayoutGrid, Phone, LogOut, Users } from 'lucide-react';

const principalItems = [
  { title: 'Visão Geral', url: '/client/dashboard', icon: Home, tourId: 'nav-dashboard' },
  { title: 'Minhas Obras', url: '/client/projects', icon: LayoutGrid, tourId: 'nav-projects', badgeKey: 'projects' as const },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays, tourId: 'nav-timeline' },
];

const operacionalItems = [
  { title: 'Documentos', url: '/client/documents', icon: FileText, tourId: 'nav-documents', badgeKey: 'documents' as const },
  { title: 'Equipe Técnica', url: '/client/team', icon: Users, tourId: 'nav-team' },
  { title: 'Chamadas', url: '/client/calls', icon: Phone, tourId: 'nav-calls' },
];

type BadgeKey = 'projects' | 'documents';

function MenuBadge({ count, accent = false }: { count: number; accent?: boolean }) {
  if (count <= 0) return null;
  return (
    <span
      className="ml-auto tabular-nums shrink-0 flex items-center justify-center"
      style={{
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        fontSize: 10,
        fontWeight: 700,
        padding: '0 6px',
        background: accent ? 'rgba(232,71,42,0.85)' : 'rgba(255,255,255,0.12)',
        color: accent ? '#ffffff' : 'rgba(255,255,255,0.6)',
        border: accent ? '1px solid rgba(232,71,42,0.4)' : '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {count}
    </span>
  );
}

function SidebarNavItem({
  item,
  isActive,
  collapsed,
  badgeCount,
  badgeAccent,
}: {
  item: { title: string; url: string; icon: typeof Home; tourId: string; badgeKey?: BadgeKey };
  isActive: boolean;
  collapsed: boolean;
  badgeCount?: number;
  badgeAccent?: boolean;
}) {
  return (
    <SidebarMenuItem className="mx-2 my-[1px]" {...(item.tourId ? { 'data-tour': item.tourId } : {})}>
      <SidebarMenuButton asChild>
        <NavLink
          to={item.url}
          className="relative flex items-center gap-[10px] px-3 py-2.5 rounded-lg text-[13px] font-medium hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)] overflow-hidden"
          activeClassName=""
          style={{
            color: isActive ? '#ffffff' : 'rgba(255,255,255,0.55)',
            background: isActive
              ? 'linear-gradient(90deg, rgba(232,71,42,0.12) 0%, rgba(232,71,42,0.03) 60%, transparent 100%)'
              : 'transparent',
            fontWeight: isActive ? 600 : 500,
            transition: 'all 150ms ease',
          }}
        >
          {/* Active indicator bar */}
          {isActive && (
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-sm"
              style={{
                width: 3,
                height: '55%',
                backgroundColor: '#e8472a',
                boxShadow: '0 0 8px rgba(232,71,42,0.5), 0 0 20px rgba(232,71,42,0.15)',
              }}
            />
          )}
          <item.icon
            className="h-[18px] w-[18px] shrink-0"
            style={{
              opacity: isActive ? 1 : 0.7,
              filter: isActive ? 'drop-shadow(0 0 3px rgba(255,255,255,0.2))' : 'none',
              transition: 'all 200ms ease',
            }}
          />
          {!collapsed && (
            <>
              <span className="flex-1 truncate">{item.title}</span>
              {badgeCount !== undefined && <MenuBadge count={badgeCount} accent={badgeAccent} />}
            </>
          )}
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function ClientSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut, profile } = useAuth();
  const location = useLocation();

  // Dynamic badge data
  useProjectStore();
  const projects = getStoreProjects();
  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const pendingApprovals = usePendingApprovalsCount();

  const badges: Record<BadgeKey, { count: number; accent?: boolean }> = {
    projects: { count: activeProjects.length },
    documents: { count: pendingApprovals, accent: pendingApprovals > 0 },
  };

  const isActive = (url: string) => location.pathname === url || location.pathname.startsWith(url + '/');

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border hidden md:flex">
      {/* Logo */}
      <div className="flex items-center px-[18px] py-5 pb-4 shrink-0">
        <img src={logoWhite} alt="Logo" className={collapsed ? 'h-8' : 'h-14'} />
      </div>
      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <SidebarContent className="pt-2">
        {/* PRINCIPAL */}
        <SidebarGroup>
          <SidebarGroupLabel
            className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-5 pt-4 pb-1.5"
            style={{ color: 'rgba(255,255,255,0.30)' }}
          >
            Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {principalItems.map(item => (
                <SidebarNavItem
                  key={item.title}
                  item={item}
                  isActive={isActive(item.url)}
                  collapsed={collapsed}
                  badgeCount={item.badgeKey ? badges[item.badgeKey]?.count : undefined}
                  badgeAccent={item.badgeKey ? badges[item.badgeKey]?.accent : false}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* OPERACIONAL */}
        <SidebarGroup>
          <SidebarGroupLabel
            className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-5 pt-4 pb-1.5"
            style={{ color: 'rgba(255,255,255,0.30)' }}
          >
            Operacional
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {operacionalItems.map(item => (
                <SidebarNavItem
                  key={item.title}
                  item={item}
                  isActive={isActive(item.url)}
                  collapsed={collapsed}
                  badgeCount={item.badgeKey ? badges[item.badgeKey]?.count : undefined}
                  badgeAccent={item.badgeKey ? badges[item.badgeKey]?.accent : false}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <div className="mt-auto">
        {/* Profile block */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Link
            to="/client/profile"
            className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-sidebar-accent/40 ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-[34px] w-[34px]" initialsClassName="text-[11px]" />
            {!collapsed && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-white truncate">{profile?.full_name || 'Usuário'}</p>
                <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.5)' }}>{profile?.title || ''}</p>
              </div>
            )}
          </Link>
        </div>

        {/* Actions block */}
        <div className={`px-2 py-2 space-y-0.5 ${collapsed ? 'px-1.5' : ''}`} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <SidebarMenu>
            <PortalSwitcher collapsed={collapsed} />
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink
                  to="/client/settings"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
                  activeClassName=""
                  style={{ color: 'rgba(255,255,255,0.55)' }}
                >
                  <Settings className="h-[18px] w-[18px]" style={{ opacity: 0.7 }} />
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
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
                  style={{ color: 'rgba(255,255,255,0.55)' }}
                >
                  <LogOut className="h-[18px] w-[18px]" style={{ opacity: 0.7 }} />
                  {!collapsed && <span>Sair</span>}
                </button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
        {!collapsed && (
          <div className="text-[10px] text-left opacity-[0.55] pt-[50px] pb-4 px-4 text-white/55 tracking-wide">
            Desenvolvido por FCS-STUDIO
          </div>
        )}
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
        <div className="flex-1 flex flex-col min-w-0 w-full max-w-full">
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
            <div className="flex-1" />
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

          <main className="flex-1 overflow-auto pb-20 md:pb-0 w-full max-w-full min-w-0">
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
