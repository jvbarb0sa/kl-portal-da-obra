import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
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
import { Building2, BarChart3, LineChart, MessageCircle, DollarSign, Settings, LayoutGrid, LogOut, UserCog, Users, Calculator, HardHat } from 'lucide-react';

const principalItems = [
  { title: 'Dashboard', url: '/internal/dashboard', icon: LayoutGrid },
  { title: 'Projetos', url: '/internal/projects', icon: HardHat, badgeKey: 'projects' as const },
  { title: 'Custos', url: '/internal/costs', icon: Calculator },
];

const operacionalItems = [
  { title: 'Equipe', url: '/internal/team', icon: Users },
  { title: 'Timeline', url: '/internal/timeline', icon: LineChart },
  { title: 'Usuários', url: '/internal/users', icon: UserCog },
];

const comunicacaoItems = [
  { title: 'Empresas', url: '/internal/clients', icon: Building2 },
  { title: 'Chat', url: '/internal/chat', icon: MessageCircle, badgeKey: 'chat' as const },
  { title: 'Análises', url: '/internal/analytics', icon: BarChart3 },
];

type NavItem = { title: string; url: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; badgeKey?: 'projects' | 'chat' };

function MenuBadge({ count, accent }: { count: number; accent?: boolean }) {
  if (!count) return null;
  return (
    <span
      className="ml-auto flex items-center justify-center text-[10px] font-semibold leading-none tabular-nums"
      style={accent ? {
        height: 20, minWidth: 24, borderRadius: 10, padding: '0 6px',
        backgroundColor: 'rgba(232,71,42,0.85)',
        color: '#fff',
        border: '1px solid rgba(232,71,42,0.4)',
      } : {
        height: 20, minWidth: 24, borderRadius: 10, padding: '0 6px',
        backgroundColor: 'rgba(255,255,255,0.12)',
        color: 'rgba(255,255,255,0.6)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

function SidebarNavItem({ item, collapsed, badgeCount, badgeAccent }: { item: NavItem; collapsed: boolean; badgeCount?: number; badgeAccent?: boolean }) {
  const location = useLocation();
  const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + '/');

  return (
    <SidebarMenuItem className="mx-2 my-[1px]">
      <SidebarMenuButton asChild>
        <NavLink
          to={item.url}
          className="relative flex items-center gap-[10px] px-3 py-2.5 rounded-lg text-[13px] font-medium hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)] overflow-hidden"
          activeClassName=""
          style={{
            color: isActive ? '#ffffff' : 'rgba(255,255,255,0.55)',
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
          <item.icon className="h-[18px] w-[18px] shrink-0" style={{ opacity: isActive ? 1 : 0.7, filter: isActive ? 'drop-shadow(0 0 3px rgba(255,255,255,0.25))' : 'none', transition: 'all 200ms ease' }} />
          {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
          {!collapsed && badgeCount !== undefined && <MenuBadge count={badgeCount} accent={badgeAccent} />}
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavSection({ label, items, collapsed, badgeCounts }: { label: string; items: NavItem[]; collapsed: boolean; badgeCounts: Record<string, { count: number; accent?: boolean }> }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[9px] font-extrabold uppercase tracking-[0.12em] px-5 pt-4 pb-1.5" style={{ color: 'rgba(255,255,255,0.30)' }}>
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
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
        <NavSection label="Principal" items={principalItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Operacional" items={operacionalItems} collapsed={collapsed} badgeCounts={badgeCounts} />
        <NavSection label="Comunicação" items={comunicacaoItems} collapsed={collapsed} badgeCounts={badgeCounts} />
      </SidebarContent>

      {/* Footer */}
      <div className="mt-auto">
        {/* Profile block */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <Link
            to="/internal/profile"
            className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-sidebar-accent/40 ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-[34px] w-[34px]" initialsClassName="text-[11px]" />
            {!collapsed && (
              <div className="min-w-0 text-left">
                <p className="text-[13px] font-semibold text-white truncate">{profile?.full_name || 'Usuário'}</p>
                <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>{profile?.title || ''}</p>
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
                  to="/internal/settings"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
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
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
                  style={{ color: 'rgba(255,255,255,0.7)' }}
                >
                  <LogOut className="h-[18px] w-[18px]" />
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
              <AnimatePresence mode="wait">
                <PageTransition key={location.pathname}>
                  <Outlet />
                </PageTransition>
              </AnimatePresence>
            </main>
          )}
        </div>
      </div>
      <MobileBottomNav portal="internal" />
      <InternalOnboarding />
    </SidebarProvider>
  );
}
