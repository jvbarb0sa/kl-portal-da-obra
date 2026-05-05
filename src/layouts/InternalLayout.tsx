import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { PageTransition } from '@/components/PageTransition';
import InternalOnboarding from '@/components/InternalOnboarding';
import { useAuth } from '@/components/AuthProvider';
import { NavLink } from '@/components/NavLink';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CommandPalette } from '@/components/CommandPalette';
import { UserAvatar } from '@/components/UserAvatar';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileHeader } from '@/components/MobileHeader';
import logoWhite from '@/assets/logo-white.svg';
import PortalSwitcher from '@/components/PortalSwitcher';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar,
} from '@/components/ui/sidebar';
import { useChatUnreadCount } from '@/hooks/useChatUnreadCount';
import { useProjectStore } from '@/stores/projectStore';
import { Building2, BarChart3, LineChart, MessageCircle, Settings, LayoutGrid, LogOut, UserCog, Users, Calculator, HardHat, CalendarDays, Megaphone, Lock } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { canAccessSocialHub, normalizeEmail } from '@/lib/socialHubAccess';

const visaoGeralItems = [
  { title: 'Dashboard', url: '/internal/dashboard', icon: LayoutGrid },
];

const operacaoItems = [
  { title: 'Projetos', url: '/internal/projects', icon: HardHat, badgeKey: 'projects' as const },
  { title: 'Agenda', url: '/internal/agenda', icon: CalendarDays },
  { title: 'Timeline', url: '/internal/timeline', icon: LineChart },
  { title: 'Chat', url: '/internal/chat', icon: MessageCircle, badgeKey: 'chat' as const },
];

const financeiroItems = [
  { title: 'Custos', url: '/internal/costs', icon: Calculator },
];

const gestaoItems = [
  { title: 'Equipe', url: '/internal/team', icon: Users },
  { title: 'Empresas', url: '/internal/clients', icon: Building2 },
  { title: 'Usuários', url: '/internal/users', icon: UserCog },
];

const inteligenciaItems = [
  { title: 'Análises', url: '/internal/analytics', icon: BarChart3 },
  { title: 'Social Hub', url: '/internal/social-hub', icon: Megaphone },
];

type NavItem = { title: string; url: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; badgeKey?: 'projects' | 'chat' };

function MenuBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span
      className="ml-auto flex items-center justify-center font-mono-data text-[10px] font-semibold leading-none tabular-nums"
      style={{
        height: 18, minWidth: 20, borderRadius: 6, padding: '0 6px',
        backgroundColor: 'rgba(232,71,42,0.14)',
        color: '#ff9a78',
        border: '1px solid rgba(232,71,42,0.24)',
      }}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

function SidebarNavItem({ item, collapsed, badgeCount, badgeAccent }: { item: NavItem; collapsed: boolean; badgeCount?: number; badgeAccent?: boolean }) {
  const location = useLocation();
  const { user } = useAuth();
  const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + '/');
  const isSocialHub = item.title === 'Social Hub';
  const normalizedEmail = normalizeEmail(user?.email);
  const socialHubRestricted = isSocialHub && !canAccessSocialHub(normalizedEmail);

  const navContent = (
    <SidebarMenuItem className="mx-2">
      <SidebarMenuButton asChild>
        <NavLink
          to={item.url}
          className="relative flex items-center gap-[10px] px-3.5 h-[34px] rounded-[6px] text-[13px] font-medium hover:!bg-[rgba(255,255,255,0.045)] hover:!text-white overflow-hidden focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[rgba(232,71,42,0.45)]"
          activeClassName=""
          style={{
            color: isActive ? 'rgba(255,255,255,0.94)' : 'rgba(226,232,240,0.66)',
            background: isActive ? 'rgba(255,255,255,0.06)' : 'transparent',
            fontWeight: isActive ? 600 : 500,
            transition: 'background-color 140ms ease, color 140ms ease',
          }}
        >
          {isActive && (
            <span
              aria-hidden
              className="absolute left-0 top-[7px] bottom-[7px] rounded-full"
              style={{ width: '2px', backgroundColor: '#e8472a' }}
            />
          )}
          <item.icon className="h-[18px] w-[18px] shrink-0" style={{ opacity: isActive ? 1 : 0.7, transition: 'opacity 140ms ease' }} />
          {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
          {!collapsed && socialHubRestricted && (
            <Lock className="h-3 w-3 shrink-0" style={{ color: 'rgba(255,255,255,0.45)' }} aria-label="Acesso restrito" />
          )}
          {!collapsed && badgeCount !== undefined && <MenuBadge count={badgeCount} />}
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  if (socialHubRestricted) {
    return (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>{navContent}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs max-w-[220px]">
            Acesso restrito. Disponível apenas para usuários autorizados.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return navContent;
}

function NavSection({ label, items, collapsed, badgeCounts }: { label: string; items: NavItem[]; collapsed: boolean; badgeCounts: Record<string, { count: number; accent?: boolean }> }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel
        className="uppercase px-5 pt-5 pb-2.5"
        style={{
          fontSize: '10.5px',
          lineHeight: 1,
          letterSpacing: '0.085em',
          fontWeight: 650,
          color: 'rgba(226,232,240,0.42)',
        }}
      >
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-[2px]">
          {items.map((item) => (
            <SidebarNavItem
              key={item.title}
              item={item}
              collapsed={collapsed}
              badgeCount={item.badgeKey ? badgeCounts[item.badgeKey]?.count : undefined}
              badgeAccent={item.badgeKey ? badgeCounts[item.badgeKey]?.accent : undefined}
            />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function InternalSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const chatUnread = useChatUnreadCount();
  const { projects } = useProjectStore();

  const badgeCounts: Record<string, { count: number; accent?: boolean }> = {
    projects: { count: projects.length },
    chat: { count: chatUnread, accent: true },
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border hidden md:flex">
      {/* Logo */}
      <div className="flex items-center px-[18px] py-5 pb-4 shrink-0">
        <img src={logoWhite} alt="Logo" className={collapsed ? "h-8" : "h-14"} />
      </div>
      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <SidebarContent className="pt-2">
        <NavSection label="Visão Geral" items={visaoGeralItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Operação" items={operacaoItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Financeiro" items={financeiroItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Gestão" items={gestaoItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Inteligência" items={inteligenciaItems} collapsed={collapsed} badgeCounts={badgeCounts} />
      </SidebarContent>

      {/* Footer */}
      <div className="mt-auto">
        {/* Profile block */}
        <div className="mx-3 mb-1" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Link
            to="/internal/profile"
            className={`flex items-center gap-3 px-3 py-3 rounded-md transition-colors hover:bg-[rgba(255,255,255,0.06)] ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-9 w-9 rounded-md" initialsClassName="text-[11px]" />
            {!collapsed && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-white truncate leading-tight">{profile?.full_name || 'Usuário'}</p>
                <p className="text-[11px] truncate leading-tight mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>{profile?.title || ''}</p>
              </div>
            )}
          </Link>
        </div>

        {/* Actions block */}
        <div className={`mx-3 px-0 py-1.5 space-y-0.5 ${collapsed ? '' : ''}`} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <SidebarMenu>
            <PortalSwitcher collapsed={collapsed} />
            <SidebarMenuItem className="mx-0">
              <SidebarMenuButton asChild>
                <NavLink
                  to="/internal/settings"
                  className="flex items-center gap-2.5 px-3 py-[6px] rounded-md text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white"
                  activeClassName=""
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                >
                  <Settings className="h-[18px] w-[18px]" style={{ opacity: 0.85 }} />
                  {!collapsed && <span>Configurações</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="mx-0">
              <SidebarMenuButton asChild>
                <button
                  onClick={async () => {
                    await signOut();
                    window.location.href = '/login';
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-[6px] rounded-md text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                >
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

function InternalMobileHeader() {
  return (
    <MobileHeader>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <CommandPalette basePath="/internal" />
          <NotificationDropdown basePath="/internal" />
        </div>
      </div>
    </MobileHeader>
  );
}

function InternalDesktopHeader() {
  const { profile } = useAuth();

  return (
    <header className="hidden md:flex h-[52px] border-b border-border bg-card shrink-0 items-center justify-between px-7 gap-4"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
    >
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <CommandPalette basePath="/internal" />
        <NotificationDropdown basePath="/internal" />
        <Link to="/internal/profile">
          <UserAvatar
            avatarUrl={profile?.avatar_url}
            name={profile?.full_name}
            className="h-9 w-9 rounded-full cursor-pointer"
            initialsClassName="text-[11px]"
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
        <div className="h-screen flex w-full overflow-hidden">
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
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </main>
          )}
        </div>
      </div>
      <MobileBottomNav portal="internal" />
      <InternalOnboarding />
    </SidebarProvider>
  );
}
