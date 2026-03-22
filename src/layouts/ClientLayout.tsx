import { useState } from 'react';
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
import { FolderKanban, FileText, Phone, Users, LogOut, CalendarDays, Settings, Menu, X, MessageCircle } from 'lucide-react';
import logoWhite from '@/assets/logo-white.svg';
import ClientOnboarding from '@/components/ClientOnboarding';
import { useAuth } from '@/components/AuthProvider';
import PortalSwitcher from '@/components/PortalSwitcher';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useChatUnreadCount } from '@/hooks/useChatUnreadCount';

const baseNavItems = [
  { title: 'Obras', url: '/client/projects', icon: FolderKanban },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays },
  { title: 'Documentos', url: '/client/documents', icon: FileText },
  { title: 'Técnicos', url: '/client/team', icon: Users },
  { title: 'Chamadas', url: '/client/calls', icon: Phone },
  { title: 'Chat', url: '/client/chat', icon: MessageCircle, badgeKey: 'chat' as const },
];

function SidebarContentInner({ onClose }: { onClose?: () => void }) {
  const { signOut, profile } = useAuth();
  const chatUnread = useChatUnreadCount();

  const navItems = baseNavItems.map((item) => ({
    ...item,
    badge: item.badgeKey === 'chat' ? chatUnread : undefined,
  }));

  return (
    <div className="flex flex-col h-full bg-sidebar">
      <div className="flex items-center py-5 px-6 border-b border-sidebar-border">
        <img src={logoWhite} alt="Logo" className="h-12 flex-shrink-0" />
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.url}
            onClick={onClose}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
            activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-[3px] border-primary -ml-px"
          >
            <item.icon className="h-[18px] w-[18px]" />
            <span className="flex-1 flex items-center justify-between">
              {item.title}
              {item.badge && item.badge > 0 && (
                <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <NavLink
          to="/client/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-6 py-4 hover:bg-sidebar-accent/60 transition-colors duration-150"
        >
          <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-sidebar-accent-foreground truncate">{profile?.full_name || 'Usuário'}</p>
            <p className="text-xs text-sidebar-foreground/70 truncate">{profile?.title || ''}</p>
          </div>
        </NavLink>
        <div className="px-4 py-3 border-t border-sidebar-border space-y-1">
          <PortalSwitcher />
          <NavLink
            to="/client/settings"
            onClick={onClose}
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
    </div>
  );
}

export default function ClientLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[280px] flex-shrink-0 border-r border-sidebar-border flex-col">
        <SidebarContentInner />
      </aside>

      {/* Mobile Sidebar (Sheet — kept for settings/more access) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-[280px] bg-sidebar">
          <SidebarContentInner onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header — hides on scroll */}
        <MobileHeader>
          <div className="flex items-center justify-between px-4 py-3">
            <Breadcrumbs />
            <div className="flex items-center gap-2">
              <GlobalSearch basePath="/client" />
              <NotificationDropdown basePath="/client" />
            </div>
          </div>
        </MobileHeader>

        {/* Desktop Header */}
        <header className="hidden md:flex border-b border-border px-8 py-3 bg-card items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Breadcrumbs />
          </div>
          <div className="flex items-center gap-3">
            <GlobalSearch basePath="/client" />
            <NotificationDropdown basePath="/client" />
            <Link to="/client/profile">
              <UserAvatar
                avatarUrl={profile?.avatar_url}
                name={profile?.full_name}
                className="h-8 w-8 rounded-full"
                initialsClassName="text-[10px]"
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
          <p className="text-right pr-4 pb-2 pt-4 text-[10px] text-muted-foreground/50 select-none">Desenvolvido por FCS-STUDIO</p>
        </main>
      </div>
      <MobileBottomNav portal="client" />
      <ClientOnboarding />
    </div>
  );
}
