import { useMemo } from 'react';

const AVATAR_COLORS = [
  'hsl(var(--primary))',
  'hsl(210, 60%, 45%)',
  'hsl(160, 50%, 40%)',
  'hsl(280, 45%, 50%)',
  'hsl(30, 65%, 50%)',
  'hsl(350, 55%, 48%)',
  'hsl(190, 55%, 42%)',
  'hsl(45, 60%, 48%)',
];

function hashStr(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

interface ClientAvatarProps {
  company: string;
  logoUrl?: string | null;
  className?: string;
}

export function ClientAvatar({ company, logoUrl, className = '' }: ClientAvatarProps) {
  const { initials, color } = useMemo(() => {
    const words = company.trim().split(/\s+/);
    const init = words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : company.slice(0, 2).toUpperCase();
    return { initials: init, color: AVATAR_COLORS[hashStr(company) % AVATAR_COLORS.length] };
  }, [company]);

  if (logoUrl) {
    return (
      <div
        className={`flex items-center justify-center shrink-0 overflow-hidden ${className}`}
        style={{ borderRadius: 6 }}
      >
        <img
          src={logoUrl}
          alt={company}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Hide broken image, show fallback
            (e.target as HTMLImageElement).style.display = 'none';
            const parent = (e.target as HTMLImageElement).parentElement;
            if (parent) {
              parent.style.backgroundColor = color;
              parent.innerHTML = `<span style="color:white;font-size:inherit" class="font-mono font-bold">${initials}</span>`;
            }
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center shrink-0 font-mono text-[11px] font-bold text-white ${className}`}
      style={{ backgroundColor: color, borderRadius: 6 }}
    >
      {initials}
    </div>
  );
}
