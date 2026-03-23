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
import { FolderKanban, FileText, Phone, Users, LogOut, CalendarDays, Settings } from 'lucide-react';
import logoWhite from '@/assets/logo-white.svg';
import ClientOnboarding from '@/components/ClientOnboarding';
import { useAuth } from '@/components/AuthProvider';
import PortalSwitcher from '@/components/PortalSwitcher';
import { Sheet, SheetContent } from '@/components/ui/sheet';

const navItems = [
  { title: 'Minhas Obras', url: '/client/projects', icon: FolderKanban },
  { title: 'Cronograma', url: '/client/timeline', icon: CalendarDays },
  { title: 'Documentos', url: '/client/documents', icon: FileText },
  { title: 'Técnicos', url: '/client/team', icon: Users },
  { title: 'Chamadas', url: '/client/calls', icon: Phone },
];

function SidebarContentInner({ onClose }: { onClose?: () => void }) {
  const { signOut, profile } = useAuth();
  const location = useLocation();

  return (
    <div className="flex flex-col h-full bg-sidebar">
      {/* Logo */}
      <div className="flex items-center px-[18px] py-5 pb-4">
        <img src={logoWhite} alt="Logo" className="h-14 flex-shrink-0" />
      </div>
      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.12)' }} />

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-[2px]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.url || location.pathname.startsWith(item.url + '/');
          return (
            <NavLink
              key={item.title}
              to={item.url}
              onClick={onClose}
              className="flex items-center gap-[9px] mx-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
              activeClassName=""
              style={{
                color: isActive ? '#ffffff' : 'rgba(255,255,255,0.7)',
                backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
              }}
            >
              <item.icon
                className="h-[18px] w-[18px] shrink-0"
                style={{ color: isActive ? '#e8472a' : 'inherit' }}
              />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto">
        <Link
          to="/client/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-sidebar-accent/40"
          style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}
        >
          <UserAvatar avatarUrl={profile?.avatar_url} name={profile?.full_name} className="h-[34px] w-[34px]" initialsClassName="text-[11px]" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white truncate">{profile?.full_name || 'Usuário'}</p>
            <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>{profile?.title || ''}</p>
          </div>
        </Link>
        <div className="px-3 py-3 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <PortalSwitcher />
          <NavLink
            to="/client/settings"
            onClick={onClose}
            className="flex items-center gap-[9px] mx-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
            activeClassName=""
            style={{ color: 'rgba(255,255,255,0.7)' }}
          >
            <Settings className="h-[18px] w-[18px]" />
            <span>Configurações</span>
          </NavLink>
          <button
            onClick={async () => {
              await signOut();
              window.location.href = '/login';
            }}
            className="w-full flex items-center gap-[9px] mx-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.06)] hover:!text-[rgba(255,255,255,0.9)]"
            style={{ color: 'rgba(255,255,255,0.7)' }}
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
      {/* Desktop Sidebar — 220px */}
      <aside className="hidden md:flex w-[220px] flex-shrink-0 border-r border-sidebar-border flex-col">
        <SidebarContentInner />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-[260px] bg-sidebar">
          <SidebarContentInner onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader>
          <div className="flex items-center justify-between px-4 py-3">
            <Breadcrumbs />
            <div className="flex items-center gap-2">
              <GlobalSearch basePath="/client" />
              <NotificationDropdown basePath="/client" />
            </div>
          </div>
        </MobileHeader>

        <header className="hidden md:flex h-[52px] border-b border-border bg-card items-center justify-between px-7 gap-4"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
        >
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
      <MobileBottomNav portal="client" />
      <ClientOnboarding />
    </div>
  );
}