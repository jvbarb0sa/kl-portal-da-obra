interface UserAvatarProps {
  avatarUrl?: string | null;
  name?: string;
  className?: string;
  initialsClassName?: string;
}

export function UserAvatar({ avatarUrl, name, className = 'h-10 w-10 rounded-lg', initialsClassName = 'text-sm' }: UserAvatarProps) {
  const initials = name
    ? name.split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  if (avatarUrl) {
    return (
      <div className={`${className} overflow-hidden flex-shrink-0`}>
        <img src={avatarUrl} alt={name || ''} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`${className} bg-sidebar-accent flex items-center justify-center flex-shrink-0`}>
      <span className={`font-mono-data font-semibold text-sidebar-accent-foreground ${initialsClassName}`}>{initials}</span>
    </div>
  );
}
