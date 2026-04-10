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
          className="w-full flex items-center gap-2.5 px-3 py-[6px] rounded-md text-[13px] font-medium transition-colors duration-150 hover:!bg-[rgba(255,255,255,0.08)] hover:!text-white"
          style={{ color: 'rgba(255,255,255,0.6)' }}
        >
          <ArrowLeftRight className="h-[18px] w-[18px]" />
          {!collapsed && <span>Ir para {label}</span>}
        </button>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
