import { useNavigate } from 'react-router-dom';
import { flushSync } from 'react-dom';
import { useAuth } from '@/components/AuthProvider';
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { ArrowLeftRight } from 'lucide-react';

export default function PortalSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { portalRoles, activePortal, setActivePortal } = useAuth();
  const navigate = useNavigate();

  if (portalRoles.length <= 1) return null;

  const targetPortal = activePortal === 'internal' ? 'client' : 'internal';
  const label = targetPortal === 'client' ? 'Portal Cliente' : 'Portal Interno';
  const targetRoute = targetPortal === 'client' ? '/client/projects' : '/internal/dashboard';

  const handleSwitch = () => {
    flushSync(() => {
      setActivePortal(targetPortal);
    });
    navigate(targetRoute);
  };

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild>
        <button
          onClick={handleSwitch}
          className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-[12px] font-medium text-sidebar-foreground/68 transition-colors duration-150 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <ArrowLeftRight className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">Ir para {label}</span>}
        </button>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
