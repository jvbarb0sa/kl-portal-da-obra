import { Outlet, Link, useLocation } from 'react-router-dom';
import { PageTransition } from '@/components/PageTransition';
import { NavLink } from '@/components/NavLink';
import { CommandPalette } from '@/components/CommandPalette';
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
import { useChatUnreadCount } from '@/hooks/useChatUnreadCount';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';
import { CalendarDays, FileText, Settings, Home, LayoutGrid, Phone, LogOut, Users, ShieldCheck, MessageCircle } from 'lucide-react';

type BadgeKey = 'approvals' | 'messages';

const geralItems = [
  { title: 'Resumo', url: '/client/dashboard', icon: Home, tourId: 'nav-dashboard' },
];

const acompanharItems = [
  { title: 'Obras', url: '/client/projects', icon: LayoutGrid, tourId: 'nav-projects' },
  { title: 'Atualizações', url: '/client/timeline', icon: CalendarDays, tourId: 'nav-timeline' },
  { title: 'Documentos', url: '/client/documents', icon: FileText, tourId: 'nav-documents' },
];

const decidirItems: Array<{ title: string; url: string; icon: typeof Home; tourId: string; badgeKey?: BadgeKey }> = [
  { title: 'Aprovações', url: '/client/approvals', icon: ShieldCheck, tourId: 'nav-approvals', badgeKey: 'approvals' },
];

const falarItems: Array<{ title: string; url: string; icon: typeof Home; tourId: string; badgeKey?: BadgeKey }> = [
  { title: 'Mensagens', url: '/client/chat', icon: MessageCircle, tourId: 'nav-chat', badgeKey: 'messages' },
  { title: 'Chamadas', url: '/client/calls', icon: Phone, tourId: 'nav-calls' },
  { title: 'Equipe', url: '/client/team', icon: Users, tourId: 'nav-team' },
];

function MenuBadge({ count }: { count: number }) {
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
        background: 'rgba(232,71,42,0.85)',
        color: '#ffffff',
        border: '1px solid rgba(232,71,42,0.4)',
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
    <SidebarMenuItem className="mx-2" {...(item.tourId ? { 'data-tour': item.tourId } : {})}>
      <SidebarMenuButton asChild>
        <NavLink
          to={item.url}
          className="relative flex items-center gap-[10px] px-3 py-[7px] rounded-md text-[13px] font-medium hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white overflow-hidden"
          activeClassName=""
          style={{
            color: isActive ? '#ffffff' : 'rgba(255,255,255,0.65)',
            background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
            fontWeight: isActive ? 600 : 500,
            transition: 'all 180ms ease',
          }}
        >
          {isActive && (
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-sm"
              style={{
                width: '3px',
                height: '55%',
                backgroundColor: '#e8472a',
              }}
            />
          )}
          <item.icon
            className="h-[18px] w-[18px] shrink-0"
            style={{ opacity: isActive ? 1 : 0.85, transition: 'opacity 180ms ease' }}
          />
          {!collapsed && (
            <>
              <span className="flex-1 truncate">{item.title}</span>
              {badgeCount !== undefined && <MenuBadge count={badgeCount} />}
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

  useProjectStore();
  getStoreProjects();
  const pendingApprovals = usePendingApprovalsCount();
  const unreadMessages = useChatUnreadCount();

  const badges: Record<BadgeKey, { count: number; accent?: boolean }> = {
    approvals: { count: pendingApprovals, accent: pendingApprovals > 0 },
    messages: { count: unreadMessages, accent: unreadMessages > 0 },
  };

  const isActive = (url: string) => location.pathname === url || location.pathname.startsWith(url + '/');

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border hidden md:flex">
      <div className="flex items-center px-[18px] py-5 pb-4 shrink-0">
        <img src={logoWhite} alt="Logo" className={collapsed ? 'h-8' : 'h-14'} />
      </div>
      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.14em] px-5 pt-5 pb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Geral
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {geralItems.map(item => (
                <SidebarNavItem key={item.title} item={item} isActive={isActive(item.url)} collapsed={collapsed} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.14em] px-5 pt-5 pb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Acompanhar
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {acompanharItems.map(item => (
                <SidebarNavItem key={item.title} item={item} isActive={isActive(item.url)} collapsed={collapsed} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.14em] px-5 pt-5 pb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Decidir
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {decidirItems.map(item => (
                <SidebarNavItem key={item.title} item={item} isActive={isActive(item.url)} collapsed={collapsed} badgeCount={item.badgeKey ? badges[item.badgeKey]?.count : undefined} badgeAccent={item.badgeKey ? badges[item.badgeKey]?.accent : false} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.14em] px-5 pt-5 pb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Falar com a KL
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {falarItems.map(item => (
                <SidebarNavItem key={item.title} item={item} isActive={isActive(item.url)} collapsed={collapsed} badgeCount={item.badgeKey ? badges[item.badgeKey]?.count : undefined} badgeAccent={item.badgeKey ? badges[item.badgeKey]?.accent : false} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <div className="mt-auto">
        <div className="mx-3 mb-1" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Link to="/client/profile" className={`flex items-center gap-3 px-3 py-3 rounded-md transition-colors hover:bg-[rgba(255,255,255,0.06)] ${collapsed ? 'justify-center px-2' : ''}`}>
            <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-9 w-9 rounded-md" initialsClassName="text-[11px]" />
            {!collapsed && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-white truncate leading-tight">{profile?.full_name || 'Usuário'}</p>
                <p className="text-[11px] truncate leading-tight mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>{profile?.title || ''}</p>
              </div>
            )}
          </Link>
        </div>

        <div className={`mx-3 px-0 py-1.5 space-y-0.5`} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <SidebarMenu>
            <PortalSwitcher collapsed={collapsed} />
            <SidebarMenuItem className="mx-0">
              <SidebarMenuButton asChild>
                <NavLink to="/client/settings" className="flex items-center gap-2.5 px-3 py-[6px] rounded-md text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white" activeClassName="" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  <Settings className="h-[18px] w-[18px]" style={{ opacity: 0.85 }} />
                  {!collapsed && <span>Configurações</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-0">
              <SidebarMenuButton asChild>
                <button onClick={async () => { await signOut(); window.location.href = '/login'; }} className="w-full flex items-center gap-2.5 px-3 py-[6px] rounded-md text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  <LogOut className="h-[18px] w-[18px]" style={{ opacity: 0.85 }} />
                  {!collapsed && <span>Sair</span>}
                </button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
        {!collapsed && (
          <div className="text-[10px] text-left pb-3 pt-2 px-5 tracking-wide" style={{ color: 'rgba(255,255,255,0.35)' }}>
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
                <CommandPalette basePath="/client" />
                <NotificationDropdown basePath="/client" />
              </div>
            </div>
          </MobileHeader>

          <header className="hidden md:flex h-[52px] border-b border-border bg-card shrink-0 items-center justify-between px-7 gap-4" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <div data-tour="header-search">
                <CommandPalette basePath="/client" />
              </div>
              <div data-tour="header-notifications">
                <NotificationDropdown basePath="/client" />
              </div>
              <Link to="/client/profile" data-tour="header-profile">
                <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-9 w-9 rounded-full cursor-pointer" initialsClassName="text-[11px]" />
              </Link>
            </div>
          </header>

          <main className="flex-1 overflow-auto pb-20 md:pb-0 w-full max-w-full min-w-0">
            <PageTransition key={location.pathname}>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
      <MobileBottomNav portal="client" />
      <ClientOnboarding />
      <ClientTour />
    </SidebarProvider>
  );
}
