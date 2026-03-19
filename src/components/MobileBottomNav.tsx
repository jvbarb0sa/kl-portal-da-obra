import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LayoutDashboard, FolderKanban, CalendarDays, Users, User } from 'lucide-react';

interface NavItem {
  label: string;
  icon: typeof LayoutDashboard;
  path: string;
}

const internalItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/internal/dashboard' },
  { label: 'Projetos', icon: FolderKanban, path: '/internal/projects' },
  { label: 'Timeline', icon: CalendarDays, path: '/internal/timeline' },
  { label: 'Equipe', icon: Users, path: '/internal/team' },
  { label: 'Perfil', icon: User, path: '/internal/profile' },
];

const clientItems: NavItem[] = [
  { label: 'Obras', icon: FolderKanban, path: '/client/projects' },
  { label: 'Cronograma', icon: CalendarDays, path: '/client/timeline' },
  { label: 'Documentos', icon: FolderKanban, path: '/client/documents' },
  { label: 'Equipe', icon: Users, path: '/client/team' },
  { label: 'Perfil', icon: User, path: '/client/profile' },
];

interface MobileBottomNavProps {
  portal: 'internal' | 'client';
}

export function MobileBottomNav({ portal }: MobileBottomNavProps) {
  const location = useLocation();
  const items = portal === 'internal' ? internalItems : clientItems;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-area-bottom">
      <div className="flex items-stretch justify-around h-16">
        {items.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/internal/dashboard' && location.pathname.startsWith(item.path));
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center flex-1 gap-0.5 min-w-0 px-1 transition-colors duration-150 active:scale-95',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              <item.icon className={cn('h-5 w-5 shrink-0', isActive && 'drop-shadow-sm')} />
              <span className={cn(
                'text-[10px] leading-tight truncate',
                isActive ? 'font-semibold' : 'font-medium'
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
